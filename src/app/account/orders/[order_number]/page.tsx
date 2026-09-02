import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { DbOrder, DbOrderItem } from "@/lib/db-types";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatINR } from "@/lib/format";

type Params = Promise<{ order_number: string }>;

export default async function OrderDetailPage({ params }: { params: Params }) {
  const { order_number } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", order_number)
    .single<DbOrder>();

  if (!order) notFound();

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", order.id)
    .returns<DbOrderItem[]>();

  const address = order.shipping_address;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-6">
        <div>
          <p className="font-display text-lg uppercase tracking-wide text-foreground">
            {order.order_number}
          </p>
          <p className="text-xs text-muted">
            Placed{" "}
            {new Date(order.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div>
        <p className="mb-3 font-display text-xs uppercase tracking-[0.15em] text-muted">
          Items
        </p>
        <div className="space-y-2">
          {items?.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between border border-border bg-surface p-4 text-sm"
            >
              <span>
                {item.product_name_snapshot}{" "}
                <span className="text-muted">× {item.qty}</span>
              </span>
              <span>{formatINR(item.price_snapshot * item.qty)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <p className="mb-2 font-display text-xs uppercase tracking-[0.15em] text-muted">
            Shipping Address
          </p>
          <p className="text-sm leading-relaxed text-foreground/80">
            {address.fullName}
            <br />
            {address.addressLine1}
            {address.addressLine2 && (
              <>
                <br />
                {address.addressLine2}
              </>
            )}
            <br />
            {address.city}, {address.state} {address.pincode}
            <br />
            India · {address.phone}
          </p>
        </div>
        <div>
          <p className="mb-2 font-display text-xs uppercase tracking-[0.15em] text-muted">
            Order Summary
          </p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span>
                {order.shipping_fee === 0 ? "Free" : formatINR(order.shipping_fee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 text-foreground">
              <span>Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
