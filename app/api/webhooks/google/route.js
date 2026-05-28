import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api";
import { makeSlug } from "@/lib/slug";
import { pickRoundRobinRep } from "@/lib/assign";
import { notifyLeadAssigned } from "@/lib/push";

export const dynamic = "force-dynamic";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return fail("Bad payload");
  }

  const key = req.headers.get("x-webhook-key") || body?.google_key;
  if (process.env.GOOGLE_WEBHOOK_SECRET && key !== process.env.GOOGLE_WEBHOOK_SECRET) {
    return fail("Unauthorized", 401);
  }

  let fields = body;
  if (Array.isArray(body?.user_column_data)) {
    fields = Object.fromEntries(
      body.user_column_data.map((c) => [c.column_id || c.column_name, c.string_value])
    );
  }

  const teacherName = fields.teacherName || fields.FULL_NAME || fields.full_name || "Unknown";
  const coachingName = fields.coachingName || fields.COMPANY_NAME || fields.coaching || "Unknown";
  const mobile = fields.mobile || fields.PHONE_NUMBER || fields.phone || "";
  if (!mobile) return fail("Missing mobile");

  const assignedToId = await pickRoundRobinRep();
  const lead = await prisma.lead.create({
    data: {
      slug: makeSlug("ld"),
      teacherName,
      coachingName,
      mobile,
      email: fields.email || fields.EMAIL || null,
      numStudents: parseInt(fields.numStudents || 0, 10) || 0,
      city: fields.city || fields.CITY || null,
      source: "google",
      assignedToId,
    },
  });
  await prisma.activity.create({
    data: { leadId: lead.id, type: "created", message: "Lead captured from Google Ads" },
  });
  if (assignedToId) await notifyLeadAssigned(assignedToId, lead);
  return ok({ id: lead.id }, { status: 201 });
}
