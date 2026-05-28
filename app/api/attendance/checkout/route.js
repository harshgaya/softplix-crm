import { prisma } from "@/lib/prisma";
import { ok, fail, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function POST() {
  const { session, error } = await requireSession();
  if (error) return error;

  const open = await prisma.attendance.findFirst({
    where: { userId: session.id, day: today(), checkOutAt: null },
    orderBy: { checkInAt: "desc" },
  });
  if (!open) return fail("Not checked in");

  const record = await prisma.attendance.update({
    where: { id: open.id },
    data: { checkOutAt: new Date() },
  });
  return ok(record);
}
