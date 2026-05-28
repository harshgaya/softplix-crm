import { prisma } from "@/lib/prisma";
import { ok, fail, requireSession } from "@/lib/api";
import { signedUrl, removeObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

async function loadDoc(id, session) {
  const doc = await prisma.document.findUnique({
    where: { id },
    include: { lead: { select: { assignedToId: true } } },
  });
  if (!doc) return { error: fail("Not found", 404) };
  if (session.role === "rep" && doc.lead.assignedToId !== session.id) {
    return { error: fail("Forbidden", 403) };
  }
  return { doc };
}

export async function GET(_req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const { doc, error: e2 } = await loadDoc(params.id, session);
  if (e2) return e2;
  try {
    const url = await signedUrl(doc.path, 600);
    return ok({ url });
  } catch (e) {
    return fail(e.message, 502);
  }
}

export async function DELETE(_req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const { doc, error: e2 } = await loadDoc(params.id, session);
  if (e2) return e2;
  await removeObject(doc.path).catch(() => {});
  await prisma.document.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
