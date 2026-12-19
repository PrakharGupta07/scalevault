import { createHmac } from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DbOrderItem } from "@/lib/db-types";

type VerifyBody = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export async function POST(request: Request) {
  const body: VerifyBody = await request.json();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  const expectedSignature = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("razorpay_order_id", razorpay_order_id)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Idempotent: webhook or a retried client call may have already marked this paid.
  if (order.status === "pending_payment") {
    await admin
      .from("orders")
      .update({ status: "paid", razorpay_payment_id })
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

  return NextResponse.json({ orderNumber: order.order_number });
}
