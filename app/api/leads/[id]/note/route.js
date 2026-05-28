import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;

  const body = await parseBody(req);
  const message = (body?.message || "").trim();
  if (!message) return fail("Note is required");

  const lead = await prisma.lead.findUnique({ where: { id: params.id } });
  if (!lead) return fail("Not found", 404);
  if (session.role === "rep" && lead.assignedToId !== session.id) return fail("Forbidden", 403);

  const activity = await prisma.activity.create({
    data: { leadId: params.id, userId: session.id, type: "note", message },
    include: { user: { select: { name: true } } },
  });
  return ok(activity, { status: 201 });
}
