import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { dealSchema } from "@/lib/validators";
import { makeSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const where = {};
  if (session.role === "rep") where.lead = { assignedToId: session.id };
  const deals = await prisma.deal.findMany({
    where,
    include: {
      plan: true,
      lead: { select: { id: true, slug: true, teacherName: true, coachingName: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  return ok(deals);
}

export async function POST(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = dealSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;

  const deal = await prisma.deal.create({
    data: {
      slug: makeSlug("dl"),
      leadId: d.leadId,
      planId: d.planId || null,
      amount: d.amount,
      billingCycle: d.billingCycle,
      startDate: d.startDate ? new Date(d.startDate) : new Date(),
    },
    include: { plan: true },
  });

  await prisma.lead.update({ where: { id: d.leadId }, data: { stage: "onboarded" } });
  await prisma.activity.create({
    data: {
      leadId: d.leadId,
      userId: session.id,
      type: "deal",
      message: `Deal won - ${d.amount} (${d.billingCycle})`,
    },
  });
  return ok(deal, { status: 201 });
}
