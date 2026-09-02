import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AccountOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { count: orderCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", user?.id ?? "");

  return (
    <div className="space-y-6">
      <div className="border border-border bg-surface p-6">
        <p className="text-xs uppercase tracking-wide text-muted">Signed in as</p>
        <p className="mt-1 text-base text-foreground">{user?.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/account/orders"
          className="border border-border bg-surface p-6 transition-colors hover:border-accent/50"
        >
          <p className="font-display text-2xl text-accent">{orderCount ?? 0}</p>
          <p className="mt-1 text-sm text-muted">Orders placed — view history</p>
        </Link>
        <Link
          href="/account/addresses"
          className="border border-border bg-surface p-6 transition-colors hover:border-accent/50"
        >
          <p className="font-display text-2xl text-accent">Manage</p>
          <p className="mt-1 text-sm text-muted">Saved shipping addresses</p>
        </Link>
      </div>
    </div>
  );
}
