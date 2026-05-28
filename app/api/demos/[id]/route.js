import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const data = {};
  if (body?.status) data.status = body.status;
  if (body?.scheduledAt) data.scheduledAt = new Date(body.scheduledAt);
  if (body?.mode) data.mode = body.mode;
  if (body?.notes !== undefined) data.notes = body.notes;
  const demo = await prisma.demo.update({ where: { id: params.id }, data });
  return ok(demo);
}

export async function DELETE(_req, { params }) {
  const { error } = await requireSession();
  if (error) return error;
  await prisma.demo.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
