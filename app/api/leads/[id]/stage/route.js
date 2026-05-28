import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";
import { STAGES, STAGE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { session, error } = await requireSession();
  if (error) return error;

  const body = await parseBody(req);
  const stage = body?.stage;
  if (!STAGES.includes(stage)) return fail("Invalid stage");

  const existing = await prisma.lead.findUnique({ where: { id: params.id } });
  if (!existing) return fail("Not found", 404);
  if (session.role === "rep" && existing.assignedToId !== session.id) return fail("Forbidden", 403);

  const lead = await prisma.lead.update({ where: { id: params.id }, data: { stage } });
  await prisma.activity.create({
    data: {
      leadId: lead.id,
      userId: session.id,
      type: "stage",
      message: `Stage changed to ${STAGE_LABELS[stage]}`,
    },
  });
  return ok(lead);
}
