import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { leadCreateSchema } from "@/lib/validators";
import { makeSlug } from "@/lib/slug";
import { pickRoundRobinRep } from "@/lib/assign";
import { STUDENT_BUCKETS } from "@/lib/constants";
import { notifyLeadAssigned } from "@/lib/push";

export const dynamic = "force-dynamic";

const SORTABLE = {
  updatedAt: "updatedAt",
  teacherName: "teacherName",
  numStudents: "numStudents",
  createdAt: "createdAt",
};

export async function GET(req) {
  const { session, error } = await requireSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const stage = searchParams.get("stage");
  const source = searchParams.get("source");
  const assignedToId = searchParams.get("assignedToId");
  const q = searchParams.get("q");
  const bucket = searchParams.get("bucket");
  const sort = SORTABLE[searchParams.get("sort")] || "updatedAt";
  const dir = searchParams.get("dir") === "asc" ? "asc" : "desc";

  const base = {};
  if (source) base.source = source;
  if (assignedToId) base.assignedToId = assignedToId;
  if (q) {
    base.OR = [
      { teacherName: { contains: q, mode: "insensitive" } },
      { coachingName: { contains: q, mode: "insensitive" } },
      { mobile: { contains: q } },
      { city: { contains: q, mode: "insensitive" } },
    ];
  }
  if (bucket) {
    const b = STUDENT_BUCKETS.find((x) => x.label === bucket);
    if (b) base.numStudents = { gte: b.min, lte: b.max };
  }
  if (session.role === "rep") base.assignedToId = session.id;

  const where = { ...base };
  if (stage) where.stage = stage;

  const [leads, groups] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: { assignedTo: { select: { id: true, name: true } } },
      orderBy: { [sort]: dir },
      take: 500,
    }),
    prisma.lead.groupBy({ by: ["stage"], where: base, _count: { _all: true } }),
  ]);

  const counts = {};
  let allTotal = 0;
  for (const g of groups) {
    counts[g.stage] = g._count._all;
    allTotal += g._count._all;
  }
  counts.all = allTotal;

  return ok({ leads, counts });
}

export async function POST(req) {
  const { session, error } = await requireSession();
  if (error) return error;

  const body = await parseBody(req);
  const parsed = leadCreateSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const data = parsed.data;
  let assignedToId = data.assignedToId || null;
  if (!assignedToId) assignedToId = session.role === "rep" ? session.id : await pickRoundRobinRep();

  const lead = await prisma.lead.create({
    data: {
      ...data,
      slug: makeSlug("ld"),
      assignedToId,
    },
  });
  await prisma.activity.create({
    data: { leadId: lead.id, userId: session.id, type: "created", message: "Lead created" },
  });
  if (assignedToId && assignedToId !== session.id) {
    await notifyLeadAssigned(assignedToId, lead);
  }
  return ok(lead, { status: 201 });
}
