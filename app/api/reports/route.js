import { prisma } from "@/lib/prisma";
import { ok, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  const leadWhere = session.role === "rep" ? { assignedToId: session.id } : {};

  const [bySource, byStage, reps, deals] = await Promise.all([
    prisma.lead.groupBy({ by: ["source"], where: leadWhere, _count: { _all: true } }),
    prisma.lead.groupBy({ by: ["stage"], where: leadWhere, _count: { _all: true } }),
    prisma.user.findMany({
      where: { role: "rep" },
      select: {
        id: true,
        name: true,
        _count: { select: { leads: true } },
      },
    }),
    prisma.deal.findMany({
      where: { status: "active" },
      include: { lead: { select: { assignedToId: true } } },
    }),
  ]);

  const revenueByRep = {};
  for (const d of deals) {
    const rid = d.lead?.assignedToId || "unassigned";
    revenueByRep[rid] = (revenueByRep[rid] || 0) + d.amount;
  }

  return ok({
    bySource: bySource.map((s) => ({ source: s.source, count: s._count._all })),
    byStage: byStage.map((s) => ({ stage: s.stage, count: s._count._all })),
    reps: reps.map((r) => ({
      id: r.id,
      name: r.name,
      leads: r._count.leads,
      revenue: revenueByRep[r.id] || 0,
    })),
    totalRevenue: deals.reduce((s, d) => s + d.amount, 0),
  });
}
