import { prisma } from "@/lib/prisma";

export async function pickRoundRobinRep() {
  const reps = await prisma.user.findMany({
    where: { role: "rep", active: true },
    select: { id: true },
  });
  if (reps.length === 0) return null;
  const counts = await prisma.lead.groupBy({
    by: ["assignedToId"],
    _count: { _all: true },
  });
  const map = new Map(counts.map((c) => [c.assignedToId, c._count._all]));
  reps.sort((a, b) => (map.get(a.id) || 0) - (map.get(b.id) || 0));
  return reps[0].id;
}
