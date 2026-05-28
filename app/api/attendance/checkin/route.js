import { prisma } from "@/lib/prisma";
import { ok, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function POST() {
  const { session, error } = await requireSession();
  if (error) return error;

  const existing = await prisma.attendance.findFirst({
    where: { userId: session.id, day: today(), checkOutAt: null },
  });
  if (existing) return ok(existing);

  const record = await prisma.attendance.create({
    data: { userId: session.id, day: today() },
  });
  return ok(record, { status: 201 });
}
