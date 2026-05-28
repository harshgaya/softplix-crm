import { prisma } from "@/lib/prisma";
import { ok, parseBody, requireAdmin } from "@/lib/api";
import { hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await parseBody(req);
  const data = {};
  if (body?.name) data.name = body.name;
  if (body?.role) data.role = body.role;
  if (body?.active !== undefined) data.active = !!body.active;
  if (body?.password) data.passwordHash = await hashPassword(body.password);
  const user = await prisma.user.update({
    where: { id: params.id },
    data,
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  return ok(user);
}

export async function DELETE(_req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  await prisma.user.update({ where: { id: params.id }, data: { active: false } });
  return ok({ deactivated: true });
}
