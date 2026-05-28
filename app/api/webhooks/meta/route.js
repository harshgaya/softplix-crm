import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api";
import { makeSlug } from "@/lib/slug";
import { pickRoundRobinRep } from "@/lib/assign";
import { notifyLeadAssigned } from "@/lib/push";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  if (mode === "subscribe" && token === process.env.META_WEBHOOK_SECRET) {
    return new NextResponse(challenge || "", { status: 200 });
  }
  return fail("Verification failed", 403);
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return fail("Bad payload");
  }

  const fields =
    body?.teacherName || body?.coachingName
      ? body
      : body?.field_data
      ? Object.fromEntries(body.field_data.map((f) => [f.name, (f.values || [])[0]]))
      : body || {};

  const teacherName = fields.teacherName || fields.full_name || fields.name || "Unknown";
  const coachingName = fields.coachingName || fields.coaching || fields.company_name || "Unknown";
  const mobile = fields.mobile || fields.phone_number || fields.phone || "";
  if (!mobile) return fail("Missing mobile");

  const assignedToId = await pickRoundRobinRep();
  const lead = await prisma.lead.create({
    data: {
      slug: makeSlug("ld"),
      teacherName,
      coachingName,
      mobile,
      email: fields.email || null,
      numStudents: parseInt(fields.numStudents || fields.students || 0, 10) || 0,
      city: fields.city || null,
      source: "meta",
      assignedToId,
    },
  });
  await prisma.activity.create({
    data: { leadId: lead.id, type: "created", message: "Lead captured from Meta Ads" },
  });
  if (assignedToId) await notifyLeadAssigned(assignedToId, lead);
  return ok({ id: lead.id }, { status: 201 });
}
