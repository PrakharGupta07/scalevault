import webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

export const pushConfigured = Boolean(
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
);

let ready = false;
function init() {
  if (ready || !pushConfigured) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:hello@scalevault.in",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
  ready = true;
}

export type PushPayload = { title: string; body: string; url?: string; image?: string; tag?: string };

/** Sends to every subscriber; removes subscriptions the push service says are gone. */
export async function sendPushToAll(payload: PushPayload) {
  if (!pushConfigured) throw new Error("Push is not configured");
  init();
  const db = createAdminClient();
  const { data: subs, error } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth");
  if (error) throw error;

  const sentIds: string[] = [];
  const gone: string[] = [];
  const body = JSON.stringify(payload);
  await Promise.all(
    (subs ?? []).map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 60 * 60 * 24 });
        sentIds.push(s.id);
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) gone.push(s.id);
      }
    })
  );
  if (gone.length) await db.from("push_subscriptions").delete().in("id", gone);
  if (sentIds.length)
    await db.from("push_subscriptions").update({ last_sent_at: new Date().toISOString() }).in("id", sentIds);
  return { total: subs?.length ?? 0, sent: sentIds.length, removed: gone.length };
}
