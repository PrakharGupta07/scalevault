"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { INDIAN_STATES, type IndianState } from "@/lib/types";
import type { DbCustomerAddress } from "@/lib/db-types";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { trackBeginCheckout, trackPurchase } from "@/lib/analytics-events";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const emptyAddress = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: INDIAN_STATES[0] as IndianState,
  pincode: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, hydrated, subtotal, shippingFee, total, clear } = useCart();
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState(emptyAddress);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function prefill() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email ?? "");

      const { data: addresses } = await supabase
        .from("customer_addresses")
        .select("*")
        .order("is_default", { ascending: false })
        .limit(1)
        .returns<DbCustomerAddress[]>();

      const saved = addresses?.[0];
      if (saved) {
        setAddress({
          fullName: saved.full_name,
          phone: saved.phone,
          addressLine1: saved.address_line1,
          addressLine2: saved.address_line2 ?? "",
          city: saved.city,
          state: saved.state as IndianState,
          pincode: saved.pincode,
        });
      }
    }
    prefill();
  }, []);

  useEffect(() => {
    if (lines.length > 0) {
      trackBeginCheckout(
        lines.map((l) => ({
          item_id: l.productId,
          item_name: l.name,
          item_brand: l.brandName,
          price: l.price,
          quantity: l.qty,
        })),
        total
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!hydrated) return null;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="text-muted">Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block text-sm text-accent underline">
          Browse the Vault
        </Link>
      </div>
    );
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, variantId: l.variantId ?? null, qty: l.qty })),
          shippingAddress: address,
          email,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.razorpayOrderId,
        name: "ScaleVault",
        description: `Order ${data.orderNumber}`,
        prefill: { name: address.fullName, email, contact: address.phone },
        theme: { color: "#7b6142" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/checkout/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok) {
            trackPurchase(
              verifyData.orderNumber,
              lines.map((l) => ({
                item_id: l.productId,
                item_name: l.name,
                item_brand: l.brandName,
                price: l.price,
                quantity: l.qty,
              })),
              total,
              shippingFee
            );
            clear();
            router.push(`/order/${verifyData.orderNumber}/confirmation`);
          } else {
            setError("Payment succeeded but verification failed. Contact support with your payment ID.");
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.open();
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  const inputClasses =
    "w-full border border-border bg-surface px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none";

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <h1 className="mb-10 font-display text-4xl text-foreground">
        Checkout
      </h1>

      <div className="grid gap-10 font-mono md:grid-cols-[1fr_360px]">
        <form onSubmit={handlePay} className="space-y-4">
          <p className="text-xs uppercase tracking-[0.15em] text-muted">
            Shipping Address — India Only
          </p>
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClasses}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Full name"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              className={inputClasses}
            />
            <input
              required
              placeholder="Phone"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              className={inputClasses}
            />
          </div>
          <input
            required
            placeholder="Address line 1"
            value={address.addressLine1}
            onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
            className={inputClasses}
          />
          <input
            placeholder="Address line 2 (optional)"
            value={address.addressLine2}
            onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
            className={inputClasses}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="City"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              className={inputClasses}
            />
            <select
              value={address.state}
              onChange={(e) =>
                setAddress({ ...address, state: e.target.value as IndianState })
              }
              className={inputClasses}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Pincode"
              inputMode="numeric"
              maxLength={6}
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
              className={inputClasses}
            />
          </div>
          <input value="India" disabled className={`${inputClasses} opacity-60`} />

          {error && <p className="text-sm text-danger">{error}</p>}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Processing…" : `Pay ${formatINR(total)}`}
          </Button>
        </form>

        <div className="panel h-fit space-y-3 p-6">
          <p className="text-xs uppercase tracking-[0.15em] text-muted">
            Order Summary
          </p>
          {lines.map((line) => (
            <div key={`${line.productId}:${line.variantId ?? ""}`} className="flex justify-between text-sm">
              <span className="text-foreground/80">
                {line.name}
                {line.variantName ? ` · ${line.variantName}` : ""} × {line.qty}
              </span>
              <span>{formatINR(line.price * line.qty)}</span>
            </div>
          ))}
          <div className="space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 text-base text-foreground">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
