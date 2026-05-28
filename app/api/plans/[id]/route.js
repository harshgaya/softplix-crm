import { prisma } from "@/lib/prisma";
import { ok, parseBody, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await parseBody(req);
  const data = {};
  if (body?.name) data.name = body.name;
  if (body?.price !== undefined) data.price = parseInt(body.price, 10) || 0;
  if (body?.billingCycle) data.billingCycle = body.billingCycle;
  if (body?.active !== undefined) data.active = !!body.active;
  const plan = await prisma.plan.update({ where: { id: params.id }, data });
  return ok(plan);
}

export async function DELETE(_req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  await prisma.plan.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
