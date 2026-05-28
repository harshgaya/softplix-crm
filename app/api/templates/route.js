import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession, requireManager } from "@/lib/api";
import { templateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { error } = await requireSession();
  if (error) return error;
  const { searchParams } = new URL(req.url);
  const channel = searchParams.get("channel");
  const where = channel ? { channel } : {};
  const templates = await prisma.template.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return ok(templates);
}

export async function POST(req) {
  const { session, error } = await requireManager();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = templateSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const template = await prisma.template.create({
    data: { ...parsed.data, createdById: session.id },
  });
  return ok(template, { status: 201 });
}
