import { ok, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return ok(session);
}
