"use client";

import { use, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbOrder, DbOrderItem } from "@/lib/db-types";
import type { OrderStatus } from "@/lib/types";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatINR } from "@/lib/format";

type Params = Promise<{ id: string }>;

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

export default function AdminOrderDetailPage({ params }: { params: Params }) {
  const { id } = use(params);
  const [order, setOrder] = useState<DbOrder | null>(null);
  const [items, setItems] = useState<DbOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  async function load() {
    const supabase = createClient();
    const [{ data: orderData }, { data: itemData }] = await Promise.all([
      supabase.from("orders").select("*").eq("id", id).single<DbOrder>(),
      supabase.from("order_items").select("*").eq("order_id", id).returns<DbOrderItem[]>(),
    ]);
    setOrder(orderData ?? null);
    setItems(itemData ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleStatusChange(status: OrderStatus) {
    setUpdating(true);
    const supabase = createClient();
    await supabase.from("orders").update({ status }).eq("id", id);
    await load();
    setUpdating(false);
  }

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (!order) return <p className="text-sm text-danger">Order not found.</p>;

  const address = order.shipping_address;

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-6">
        <div>
          <p className="font-display text-lg uppercase tracking-wide text-foreground">
            {order.order_number}
          </p>
          <p className="text-xs text-muted">
            {new Date(order.created_at).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <select
            value={order.status}
            disabled={updating}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            className="border border-border bg-surface px-3 py-2 text-sm text-foreground"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <p className="mb-3 font-display text-xs uppercase tracking-[0.15em] text-muted">
          Items
        </p>
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between border border-border bg-surface p-4 text-sm"
            >
              <span>
                {item.product_name_snapshot} <span className="text-muted">× {item.qty}</span>
              </span>
              <span>{formatINR(item.price_snapshot * item.qty)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <p className="mb-2 font-display text-xs uppercase tracking-[0.15em] text-muted">
            Customer &amp; Shipping
          </p>
          <p className="text-sm leading-relaxed text-foreground/80">
            {order.customer_name}
            <br />
            {order.email} · {order.phone}
            <br />
            {address.addressLine1}
            {address.addressLine2 && <>, {address.addressLine2}</>}
            <br />
            {address.city}, {address.state} {address.pincode}
            <br />
            India
          </p>
        </div>
        <div>
          <p className="mb-2 font-display text-xs uppercase tracking-[0.15em] text-muted">
            Payment
          </p>
          <div className="space-y-1.5 text-sm text-foreground/80">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{order.shipping_fee === 0 ? "Free" : formatINR(order.shipping_fee)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 text-foreground">
              <span>Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
            {order.razorpay_payment_id && (
              <p className="pt-2 text-xs text-muted">
                Razorpay payment: {order.razorpay_payment_id}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
