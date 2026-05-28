import { prisma } from "@/lib/prisma";
import { ok, parseBody, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const data = {};
  if (body?.status) data.status = body.status;
  if (body?.amount !== undefined) data.amount = parseInt(body.amount, 10) || 0;
  if (body?.billingCycle) data.billingCycle = body.billingCycle;
  const deal = await prisma.deal.update({ where: { id: params.id }, data });
  return ok(deal);
}

export async function DELETE(_req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;
  if (session.role !== "admin") return ok({ deleted: false });
  await prisma.deal.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
