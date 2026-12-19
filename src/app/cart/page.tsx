"use client";

import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductArt } from "@/components/ui/ProductArt";
import { formatINR } from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";
import { FREE_SHIPPING_THRESHOLD, cartLineKey } from "@/lib/types";

export default function CartPage() {
  const { lines, hydrated, subtotal, shippingFee, total, setQty, removeItem } = useCart();

  if (!hydrated) return null;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-4xl text-foreground">
          Your cart is empty
        </h1>
        <p className="mt-3 text-sm text-muted">
          Time to start a collection worth telling stories about.
        </p>
        <Link href="/shop" className={`${buttonClasses("primary", "lg")} mt-8 inline-flex`}>
          Browse the Vault
        </Link>
      </div>
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-4xl text-foreground">
        Your Cart
      </h1>

      {remaining > 0 && (
        <p className="mb-6 bg-surface px-4 py-3 font-mono text-xs uppercase tracking-[0.06em] text-accent">
          Add {formatINR(remaining)} more to unlock free shipping.
        </p>
      )}

      <div className="panel divide-y divide-border">
        {lines.map((line) => (
          <div
            key={cartLineKey(line)}
            className="flex gap-4 p-4"
          >
            <Link href={`/product/${line.slug}`} className="h-24 w-24 shrink-0">
              {line.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={line.image}
                  alt={line.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ProductArt accentColor={line.accentColor} className="h-full w-full" />
              )}
            </Link>
            <div className="flex flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/product/${line.slug}`}
                    className="font-display text-xl text-foreground hover:text-accent"
                  >
                    {line.name}
                  </Link>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    {[line.brandName, line.variantName].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  onClick={() => removeItem(cartLineKey(line))}
                  aria-label="Remove item"
                  className="text-muted hover:text-danger"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center border border-border">
                  <button
                    onClick={() => setQty(cartLineKey(line), line.qty - 1)}
                    className="p-2 text-muted hover:text-accent"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-7 text-center text-sm">{line.qty}</span>
                  <button
                    onClick={() =>
                      setQty(cartLineKey(line), Math.min(line.stockQty, line.qty + 1))
                    }
                    className="p-2 text-muted hover:text-accent"
                    aria-label="Increase quantity"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <span className="font-mono text-sm text-foreground">
                  {formatINR(line.price * line.qty)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel mt-10 ml-auto max-w-sm space-y-3 p-6 font-mono">
        <div className="flex justify-between text-sm text-muted">
          <span>Subtotal</span>
          <span>{formatINR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-muted">
          <span>Shipping</span>
          <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base text-foreground">
          <span>Total</span>
          <span>{formatINR(total)}</span>
        </div>
        <Link
          href="/checkout"
          className={`${buttonClasses("primary", "lg")} mt-4 w-full`}
        >
          Checkout
        </Link>
        <p className="text-center text-[11px] uppercase tracking-[0.1em] text-muted">
          Ships within India only
        </p>
      </div>
    </div>
  );
}
