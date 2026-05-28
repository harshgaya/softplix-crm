import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { makeSlug } from "@/lib/slug";
import { pickRoundRobinRep } from "@/lib/assign";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const { session, error } = await requireSession();
  if (error) return error;

  const body = await parseBody(req);
  const rows = Array.isArray(body?.rows) ? body.rows : null;
  if (!rows) return fail("rows array required");

  let created = 0;
  let skipped = 0;
  for (const r of rows) {
    const teacherName = (r.teacherName || r.teacher || "").toString().trim();
    const coachingName = (r.coachingName || r.coaching || "").toString().trim();
    const mobile = (r.mobile || r.phone || "").toString().trim();
    if (!teacherName || !coachingName || !mobile) {
      skipped++;
      continue;
    }
    const assignedToId = session.role === "rep" ? session.id : await pickRoundRobinRep();
    await prisma.lead.create({
      data: {
        slug: makeSlug("ld"),
        teacherName,
        coachingName,
        mobile,
        email: (r.email || "").toString().trim() || null,
        numStudents: parseInt(r.numStudents || r.students || 0, 10) || 0,
        city: (r.city || "").toString().trim() || null,
        area: (r.area || "").toString().trim() || null,
        address: (r.address || "").toString().trim() || null,
        source: "csv",
        assignedToId,
      },
    });
    created++;
  }
  return ok({ created, skipped });
}
