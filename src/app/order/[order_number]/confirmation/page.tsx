import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DbOrder, DbOrderItem } from "@/lib/db-types";
import { formatINR } from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";

type Params = Promise<{ order_number: string }>;

export default async function OrderConfirmationPage({
  params,
}: {
  params: Params;
}) {
  const { order_number } = await params;
  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("order_number", order_number)
    .single<DbOrder>();

  if (!order) notFound();

  const { data: items } = await admin
    .from("order_items")
    .select("*")
    .eq("order_id", order.id)
    .returns<DbOrderItem[]>();

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <CheckCircle2 className="mx-auto text-success" size={48} strokeWidth={1.2} />
      <h1 className="mt-6 font-display text-3xl uppercase tracking-wide text-foreground">
        Order Confirmed
      </h1>
      <p className="mt-2 text-sm text-muted">
        Thank you — your ScaleVault order{" "}
        <span className="text-foreground">{order.order_number}</span> is
        confirmed. We&rsquo;ll email updates to {order.email}.
      </p>

      <div className="mt-10 space-y-2 border border-border bg-surface p-6 text-left">
        {items?.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span className="text-foreground/80">
              {item.product_name_snapshot} × {item.qty}
            </span>
            <span>{formatINR(item.price_snapshot * item.qty)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-border pt-2 text-base text-foreground">
          <span>Total Paid</span>
          <span>{formatINR(order.total)}</span>
        </div>
      </div>

      <p className="mt-6 text-xs text-muted">
        Sourced after order confirmation — expect delivery in 7–9 business
        days, within India.
      </p>

      <Link href="/shop" className={`${buttonClasses("primary", "lg")} mt-8 inline-flex`}>
        Continue Shopping
      </Link>
    </div>
  );
}
