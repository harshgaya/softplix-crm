import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession, requireAdmin } from "@/lib/api";
import { planSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;
  const plans = await prisma.plan.findMany({ orderBy: { price: "asc" } });
  return ok(plans);
}

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = planSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const plan = await prisma.plan.create({ data: parsed.data });
  return ok(plan, { status: 201 });
}
