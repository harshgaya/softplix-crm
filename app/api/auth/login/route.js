import { prisma } from "@/lib/prisma";
import { verifyPassword, signToken, TOKEN_COOKIE } from "@/lib/auth";
import { ok, fail, parseBody } from "@/lib/api";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const body = await parseBody(req);
  if (!body?.email || !body?.password) return fail("Email and password required");

  const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
  if (!user || !user.active) return fail("Invalid credentials", 401);

  const valid = await verifyPassword(body.password, user.passwordHash);
  if (!valid) return fail("Invalid credentials", 401);

  const token = await signToken(user);
  const res = NextResponse.json({
    ok: true,
    data: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  res.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
