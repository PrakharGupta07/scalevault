import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isRazorpayConfigured, getRazorpayClient } from "@/lib/razorpay";
import { generateOrderNumber } from "@/lib/order-number";
import { calculateShipping, INDIAN_STATES } from "@/lib/types";
import type { DbProduct, DbProductVariant } from "@/lib/db-types";

type CreateOrderBody = {
  items: { productId: string; variantId?: string | null; qty: number }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  email: string;
};

export async function POST(request: Request) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        error:
          "Payments aren't set up yet — add your Razorpay test keys to .env.local to enable checkout.",
      },
      { status: 503 }
    );
  }

  const body: CreateOrderBody = await request.json();
  const { items, shippingAddress, email } = body;

  if (!items || items.length === 0) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }
  if (
    !shippingAddress?.fullName ||
    !shippingAddress?.phone ||
    !shippingAddress?.addressLine1 ||
    !shippingAddress?.city ||
    !shippingAddress?.pincode ||
    !/^\d{6}$/.test(shippingAddress.pincode) ||
    !INDIAN_STATES.includes(shippingAddress.state as (typeof INDIAN_STATES)[number]) ||
    !email
  ) {
    return NextResponse.json(
      { error: "Please provide a complete India shipping address." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  if (items.some((i) => !Number.isInteger(i.qty) || i.qty < 1)) {
    return NextResponse.json({ error: "Invalid quantity in cart." }, { status: 400 });
  }

  // The same product can appear once per colour, so look products up by unique id.
  const productIds = [...new Set(items.map((i) => i.productId))];
  const { data: products } = await admin
    .from("products")
    .select("*")
    .in("id", productIds)
    .returns<DbProduct[]>();

  if (!products || products.length !== productIds.length) {
    return NextResponse.json(
      { error: "One or more items in your cart are no longer available." },
      { status: 400 }
    );
  }

  // Colour options, if any were chosen. Products without options skip this,
  // so checkout keeps working before the variants migration is run.
  const variantIds = [...new Set(items.map((i) => i.variantId).filter((v): v is string => Boolean(v)))];
  let variants: DbProductVariant[] = [];
  if (variantIds.length > 0) {
    const { data } = await admin
      .from("product_variants")
      .select("*")
      .in("id", variantIds)
      .returns<DbProductVariant[]>();
    variants = data ?? [];
  }

  let subtotal = 0;
  const orderItemsPayload: Record<string, unknown>[] = [];
  const qtyByProduct = new Map<string, number>();
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    const variant = item.variantId ? variants.find((v) => v.id === item.variantId) : undefined;
    const productQty = (qtyByProduct.get(item.productId) ?? 0) + item.qty;
    qtyByProduct.set(item.productId, productQty);

    if (!product || product.status !== "active" || product.stock_qty < productQty) {
      return NextResponse.json(
        { error: `"${product?.name ?? "An item"}" doesn't have enough stock.` },
        { status: 400 }
      );
    }
    if (item.variantId && (!variant || variant.product_id !== product.id)) {
      return NextResponse.json(
        { error: `The colour chosen for "${product.name}" is no longer available.` },
        { status: 400 }
      );
    }
    if (variant && variant.stock_qty < item.qty) {
      return NextResponse.json(
        { error: `"${product.name}" in ${variant.name} doesn't have enough stock.` },
        { status: 400 }
      );
    }
    subtotal += product.price * item.qty;
    orderItemsPayload.push({
      product_id: product.id,
      product_name_snapshot: variant ? `${product.name} (${variant.name})` : product.name,
      price_snapshot: product.price,
      qty: item.qty,
      ...(variant ? { variant_id: variant.id, variant_name_snapshot: variant.name } : {}),
    });
  }

  const shippingFee = calculateShipping(subtotal);
  const total = subtotal + shippingFee;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const orderNumber = generateOrderNumber();

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_id: user?.id ?? null,
      customer_name: shippingAddress.fullName,
      phone: shippingAddress.phone,
      email,
      shipping_address: shippingAddress,
      subtotal,
      shipping_fee: shippingFee,
      total,
      status: "pending_payment",
    })
    .select()
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Could not create order." }, { status: 500 });
  }

  await admin
    .from("order_items")
    .insert(orderItemsPayload.map((item) => ({ ...item, order_id: order.id })));

  const razorpay = getRazorpayClient();
  const razorpayOrder = await razorpay.orders.create({
    amount: total * 100,
    currency: "INR",
    receipt: orderNumber,
  });

  await admin
    .from("orders")
    .update({ razorpay_order_id: razorpayOrder.id })
    .eq("id", order.id);

  return NextResponse.json({
    orderNumber,
    razorpayOrderId: razorpayOrder.id,
    amount: total * 100,
    currency: "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  });
}
