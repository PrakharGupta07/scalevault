import { connection } from "next/server";
import { pushConfigured } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";
import { SendPushForm } from "@/components/admin/SendPushForm";

export default async function NotificationsPage() {
  await connection();
  let subscribers = 0;
  if (pushConfigured) {
    const { count } = await createAdminClient()
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true });
    subscribers = count ?? 0;
  }

  return (
    <div className="max-w-xl">
      <h2 className="font-display text-3xl text-foreground">Drop alerts</h2>
      {pushConfigured ? (
        <>
          <p className="mt-2 text-sm text-muted">
            {subscribers} {subscribers === 1 ? "device has" : "devices have"} opted in. Use alerts for real drops and
            restocks only; people turn them off quickly when they are noisy.
          </p>
          <SendPushForm />
        </>
      ) : (
        <div className="card-noir mt-6 p-5 text-sm leading-relaxed text-muted">
          <p className="text-foreground">Push is not switched on yet.</p>
          <p className="mt-2">
            Generate keys with <code className="text-accent">npx web-push generate-vapid-keys</code>, then add{" "}
            <code className="text-accent">NEXT_PUBLIC_VAPID_PUBLIC_KEY</code>, <code className="text-accent">VAPID_PRIVATE_KEY</code> and{" "}
            <code className="text-accent">VAPID_SUBJECT</code> (mailto:your address) to the Vercel environment, run{" "}
            <code className="text-accent">supabase/migrations/20261219_push_subscriptions.sql</code>, and redeploy.
          </p>
        </div>
      )}
    </div>
  );
}
