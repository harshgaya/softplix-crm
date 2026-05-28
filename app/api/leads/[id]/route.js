import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { leadUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

async function load(id, session) {
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true } },
      activities: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
      demos: { orderBy: { scheduledAt: "desc" } },
      tasks: { orderBy: { createdAt: "desc" } },
      deals: { orderBy: { createdAt: "desc" }, include: { plan: true } },
      documents: {
        orderBy: { createdAt: "desc" },
        include: { uploadedBy: { select: { name: true } } },
      },
    },
  });
  if (!lead) return null;
  if (session.role === "rep" && lead.assignedToId !== session.id) return "forbidden";
  return lead;
}

export async function GET(_req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const lead = await load(params.id, session);
  if (!lead) return fail("Not found", 404);
  if (lead === "forbidden") return fail("Forbidden", 403);
  return ok(lead);
}

export async function PATCH(req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const existing = await prisma.lead.findUnique({ where: { id: params.id } });
  if (!existing) return fail("Not found", 404);
  if (session.role === "rep" && existing.assignedToId !== session.id) return fail("Forbidden", 403);

  const body = await parseBody(req);
  const parsed = leadUpdateSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const lead = await prisma.lead.update({ where: { id: params.id }, data: parsed.data });
  return ok(lead);
}

export async function DELETE(_req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  if (session.role !== "admin") return fail("Forbidden", 403);
  await prisma.lead.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
