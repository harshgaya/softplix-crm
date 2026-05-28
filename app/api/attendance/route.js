import { prisma } from "@/lib/prisma";
import { ok, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(req) {
  const { session, error } = await requireSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const day = searchParams.get("day");
  const userId = searchParams.get("userId");

  const where = {};
  if (day) where.day = day;
  if (session.role === "rep") {
    where.userId = session.id;
  } else if (userId) {
    where.userId = userId;
  }

  const records = await prisma.attendance.findMany({
    where,
    include: { user: { select: { id: true, name: true, role: true } } },
    orderBy: { checkInAt: "desc" },
    take: 300,
  });

  const openToday = await prisma.attendance.findFirst({
    where: { userId: session.id, day: today(), checkOutAt: null },
  });

  return ok({ records, openToday });
}
