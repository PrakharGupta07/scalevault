"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { DbOrder } from "@/lib/db-types";
import type { OrderStatus } from "@/lib/types";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatINR } from "@/lib/format";

const STATUSES: OrderStatus[] = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refund_requested",
  "refunded",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .returns<DbOrder[]>();
      setOrders(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = statusFilter
    ? orders.filter((o) => o.status === statusFilter)
    : orders;

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="font-display text-xs uppercase tracking-[0.15em] text-muted">
          {filtered.length} orders
        </p>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-border bg-surface px-3 py-2 text-sm text-foreground"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {filtered.map((order) => (
          <Link
            key={order.id}
            href={`/admin/orders/${order.id}`}
            className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-4 text-sm transition-colors hover:border-accent/50"
          >
            <span className="font-display uppercase tracking-wide text-foreground">
              {order.order_number}
            </span>
            <span className="text-muted">{order.customer_name}</span>
            <span>{formatINR(order.total)}</span>
            <OrderStatusBadge status={order.status} />
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">No orders found.</p>
        )}
      </div>
    </div>
  );
}
