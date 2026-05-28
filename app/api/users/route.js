import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession, requireAdmin } from "@/lib/api";
import { userSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  return ok(users);
}

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await parseBody(req);
  const parsed = userSchema.safeParse(body || {});
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (!parsed.data.password) return fail("Password is required");

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (exists) return fail("Email already in use");

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: parsed.data.role,
      active: parsed.data.active,
      passwordHash: await hashPassword(parsed.data.password),
    },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  return ok(user, { status: 201 });
}
