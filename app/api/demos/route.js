import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { demoSchema } from "@/lib/validators";
import { makeSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const where = {};
  if (session.role === "rep") where.assignedToId = session.id;
  const demos = await prisma.demo.findMany({
    where,
    include: { lead: { select: { id: true, slug: true, teacherName: true, coachingName: true } } },
    orderBy: { scheduledAt: "asc" },
    take: 300,
  });
  return ok(demos);
}

export async function POST(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = demoSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  const demo = await prisma.demo.create({
    data: {
      slug: makeSlug("dm"),
      leadId: d.leadId,
      scheduledAt: new Date(d.scheduledAt),
      mode: d.mode,
      status: d.status,
      notes: d.notes || null,
      assignedToId: d.assignedToId || session.id,
    },
  });
  await prisma.activity.create({
    data: { leadId: d.leadId, userId: session.id, type: "demo", message: "Demo scheduled" },
  });
  return ok(demo, { status: 201 });
}
