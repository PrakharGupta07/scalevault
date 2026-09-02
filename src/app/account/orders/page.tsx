import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { DbOrder } from "@/lib/db-types";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatINR } from "@/lib/format";

export default async function OrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("customer_id", user?.id ?? "")
    .order("created_at", { ascending: false })
    .returns<DbOrder[]>();

  if (!orders || orders.length === 0) {
    return (
      <div className="border border-border bg-surface p-10 text-center">
        <p className="text-sm text-muted">No orders yet.</p>
        <Link href="/shop" className="mt-3 inline-block text-sm text-accent underline">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/account/orders/${order.order_number}`}
          className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-5 transition-colors hover:border-accent/50"
        >
          <div>
            <p className="font-display text-sm uppercase tracking-wide text-foreground">
              {order.order_number}
            </p>
            <p className="text-xs text-muted">
              {new Date(order.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
          <span className="text-sm text-foreground">{formatINR(order.total)}</span>
          <OrderStatusBadge status={order.status} />
        </Link>
      ))}
    </div>
  );
}
