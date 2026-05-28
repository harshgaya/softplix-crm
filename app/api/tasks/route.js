import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { taskSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const where = {};
  if (session.role === "rep") where.assignedToId = session.id;
  const tasks = await prisma.task.findMany({
    where,
    include: { lead: { select: { id: true, slug: true, teacherName: true } } },
    orderBy: [{ status: "asc" }, { dueAt: "asc" }],
    take: 300,
  });
  return ok(tasks);
}

export async function POST(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = taskSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const t = parsed.data;
  const task = await prisma.task.create({
    data: {
      title: t.title,
      leadId: t.leadId || null,
      dueAt: t.dueAt ? new Date(t.dueAt) : null,
      assignedToId: t.assignedToId || session.id,
    },
  });
  return ok(task, { status: 201 });
}
