import webpush from "web-push";
import { prisma } from "@/lib/prisma";

const PUBLIC = process.env.VAPID_PUBLIC_KEY;
const PRIVATE = process.env.VAPID_PRIVATE_KEY;
const SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@softplix.in";

let configured = false;

function ensure() {
  if (configured) return true;
  if (!PUBLIC || !PRIVATE) return false;
  webpush.setVapidDetails(SUBJECT, PUBLIC, PRIVATE);
  configured = true;
  return true;
}

export function pushReady() {
  return Boolean(PUBLIC && PRIVATE);
}

export async function sendToUser(userId, payload) {
  if (!userId || !ensure()) return;
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  const body = JSON.stringify(payload);
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          body
        );
      } catch (e) {
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await prisma.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
        }
      }
    })
  );
}

export async function notifyLeadAssigned(userId, lead) {
  if (!userId) return;
  await prisma.notification.create({
    data: {
      userId,
      title: "New lead assigned",
      body: `${lead.teacherName} (${lead.coachingName})`,
    },
  });
  await sendToUser(userId, {
    title: "New lead assigned",
    body: `${lead.teacherName} - ${lead.coachingName}`,
    url: `/admin/leads/${lead.id}`,
  });
}
