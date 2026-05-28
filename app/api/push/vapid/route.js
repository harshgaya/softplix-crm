import { ok } from "@/lib/api";
import { requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;
  return ok({ publicKey: process.env.VAPID_PUBLIC_KEY || null });
}
