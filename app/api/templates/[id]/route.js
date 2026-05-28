import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireManager } from "@/lib/api";
import { templateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { error } = await requireManager();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = templateSchema.partial().safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const template = await prisma.template.update({
    where: { id: params.id },
    data: parsed.data,
  });
  return ok(template);
}

export async function DELETE(_req, { params }) {
  const { error } = await requireManager();
  if (error) return error;
  await prisma.template.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}
