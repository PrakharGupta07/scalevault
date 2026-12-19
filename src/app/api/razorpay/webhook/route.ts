import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DbOrderItem } from "@/lib/db-types";

/**
 * Authoritative backup to /api/checkout/verify-payment — Razorpay calls
 * this directly, so an order still gets marked paid even if the customer
 * closes the tab right after paying. Configure this URL (…/api/razorpay/webhook)
 * and a webhook secret in the Razorpay Dashboard → Webhooks once you go live.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature");
  const rawBody = await request.text();

  if (!signature || !process.env.RAZORPAY_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const expected = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  const signatureValid =
    Buffer.byteLength(signature) === Buffer.byteLength(expected) &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

  if (!signatureValid) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const payload = JSON.parse(rawBody);
  if (payload.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const razorpayOrderId = payload.payload.payment.entity.order_id;
  const razorpayPaymentId = payload.payload.payment.entity.id;

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("razorpay_order_id", razorpayOrderId)
    .single();

  if (order && order.status === "pending_payment") {
    await admin
      .from("orders")
      .update({ status: "paid", razorpay_payment_id: razorpayPaymentId })
      .eq("id", order.id);

    const { data: items } = await admin
      .from("order_items")
      .select("*")
      .eq("order_id", order.id)
      .returns<DbOrderItem[]>();

    for (const item of items ?? []) {
      if (item.variant_id) {
        await admin.rpc("decrement_variant_stock", {
          p_variant_id: item.variant_id,
          p_qty: item.qty,
        });
        continue;
      }
      if (!item.product_id) continue;
      await admin.rpc("decrement_stock", {
        p_product_id: item.product_id,
        p_qty: item.qty,
      });
    }
  }

  return NextResponse.json({ received: true });
}
