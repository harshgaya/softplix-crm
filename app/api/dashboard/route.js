import { prisma } from "@/lib/prisma";
import { ok, requireSession } from "@/lib/api";
import { OPEN_STAGES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;

  const leadWhere = session.role === "rep" ? { assignedToId: session.id } : {};
  const dealWhere = session.role === "rep" ? { lead: { assignedToId: session.id } } : {};

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [total, open, won, newThisWeek, stageGroups, deals, upcomingDemos, openTasks] =
    await Promise.all([
      prisma.lead.count({ where: leadWhere }),
      prisma.lead.count({ where: { ...leadWhere, stage: { in: OPEN_STAGES } } }),
      prisma.lead.count({ where: { ...leadWhere, stage: "onboarded" } }),
      prisma.lead.count({ where: { ...leadWhere, createdAt: { gte: weekAgo } } }),
      prisma.lead.groupBy({ by: ["stage"], where: leadWhere, _count: { _all: true } }),
      prisma.deal.findMany({ where: { ...dealWhere, status: "active" }, select: { amount: true } }),
      prisma.demo.findMany({
        where: {
          status: "scheduled",
          scheduledAt: { gte: new Date() },
          ...(session.role === "rep" ? { assignedToId: session.id } : {}),
        },
        include: { lead: { select: { teacherName: true, coachingName: true, slug: true } } },
        orderBy: { scheduledAt: "asc" },
        take: 6,
      }),
      prisma.task.findMany({
        where: { status: "open", ...(session.role === "rep" ? { assignedToId: session.id } : {}) },
        include: { lead: { select: { teacherName: true, slug: true } } },
        orderBy: { dueAt: "asc" },
        take: 6,
      }),
    ]);

  const revenue = deals.reduce((s, d) => s + d.amount, 0);

  return ok({
    total,
    open,
    won,
    newThisWeek,
    revenue,
    conversion: total ? Math.round((won / total) * 100) : 0,
    stageGroups: stageGroups.map((g) => ({ stage: g.stage, count: g._count._all })),
    upcomingDemos,
    openTasks,
  });
}
