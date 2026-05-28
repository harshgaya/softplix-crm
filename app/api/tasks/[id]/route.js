import { prisma } from "@/lib/prisma";
import { ok, parseBody, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const data = {};
  if (body?.status) data.status = body.status;
  if (body?.title) data.title = body.title;
  if (body?.dueAt !== undefined) data.dueAt = body.dueAt ? new Date(body.dueAt) : null;
  const task = await prisma.task.update({ where: { id: params.id }, data });
  return ok(task);
}

export async function DELETE(_req, { params }) {
  const { error } = await requireSession();
  if (error) return error;
  await prisma.task.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
