import { prisma } from "@/lib/prisma";
import { ok, fail, requireSession } from "@/lib/api";
import { uploadBuffer, storageReady } from "@/lib/storage";
import { DOCUMENT_TYPES } from "@/lib/constants";

export const dynamic = "force-dynamic";

async function guard(leadId, session) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) return { error: fail("Not found", 404) };
  if (session.role === "rep" && lead.assignedToId !== session.id) {
    return { error: fail("Forbidden", 403) };
  }
  return { lead };
}

export async function GET(_req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const g = await guard(params.id, session);
  if (g.error) return g.error;
  const documents = await prisma.document.findMany({
    where: { leadId: params.id },
    orderBy: { createdAt: "desc" },
    include: { uploadedBy: { select: { name: true } } },
  });
  return ok(documents);
}

export async function POST(req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const g = await guard(params.id, session);
  if (g.error) return g.error;

  if (!storageReady()) {
    return fail("File storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY.", 503);
  }

  let formData;
  try {
    formData = await req.formData();
  } catch {
    return fail("Expected multipart form data");
  }

  const file = formData.get("file");
  const type = String(formData.get("type") || "other");
  if (!file || typeof file === "string") return fail("File is required");
  if (!DOCUMENT_TYPES.includes(type)) return fail("Invalid document type");

  const max = 15 * 1024 * 1024;
  if (file.size > max) return fail("File exceeds 15 MB limit");

  const buffer = Buffer.from(await file.arrayBuffer());
  const safe = (file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${params.id}/${Date.now()}-${safe}`;

  try {
    await uploadBuffer(path, buffer, file.type);
  } catch (e) {
    return fail(e.message, 502);
  }

  const doc = await prisma.document.create({
    data: {
      leadId: params.id,
      type,
      name: file.name || safe,
      path,
      size: file.size,
      mime: file.type || null,
      uploadedById: session.id,
    },
  });
  await prisma.activity.create({
    data: {
      leadId: params.id,
      userId: session.id,
      type: "document",
      message: `Uploaded ${type}: ${file.name || safe}`,
    },
  });
  return ok(doc, { status: 201 });
}
