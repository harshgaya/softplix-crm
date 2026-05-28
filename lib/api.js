import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export function ok(data, init) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function requireSession() {
  const session = await getSession();
  if (!session) return { error: fail("Unauthorized", 401) };
  return { session };
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) return { error: fail("Unauthorized", 401) };
  if (session.role !== "admin") return { error: fail("Forbidden", 403) };
  return { session };
}

export async function requireManager() {
  const session = await getSession();
  if (!session) return { error: fail("Unauthorized", 401) };
  if (session.role !== "admin" && session.role !== "manager") {
    return { error: fail("Forbidden", 403) };
  }
  return { session };
}

export async function parseBody(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
