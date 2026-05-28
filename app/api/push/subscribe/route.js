import { prisma } from "@/lib/prisma";
import { ok, fail, parseBody, requireSession } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const { session, error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const endpoint = body?.endpoint;
  const p256dh = body?.keys?.p256dh;
  const auth = body?.keys?.auth;
  if (!endpoint || !p256dh || !auth) return fail("Invalid subscription");

  await prisma.pushSubscription.upsert({
    where: { endpoint },
    update: { userId: session.id, p256dh, auth },
    create: { userId: session.id, endpoint, p256dh, auth },
  });
  return ok({ subscribed: true });
}

export async function DELETE(req) {
  const { error } = await requireSession();
  if (error) return error;
  const body = await parseBody(req);
  const endpoint = body?.endpoint;
  if (endpoint) {
    await prisma.pushSubscription.deleteMany({ where: { endpoint } });
  }
  return ok({ unsubscribed: true });
}
