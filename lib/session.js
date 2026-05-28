import { cookies } from "next/headers";
import { verifyToken, TOKEN_COOKIE } from "@/lib/auth";

export async function getSession() {
  const token = cookies().get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  return {
    id: payload.sub,
    name: payload.name,
    email: payload.email,
    role: payload.role,
  };
}

export function isAdmin(session) {
  return session && session.role === "admin";
}

export function isManager(session) {
  return session && (session.role === "admin" || session.role === "manager");
}

export function seesAllLeads(session) {
  return session && session.role !== "rep";
}
