"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { trackAddToCart } from "@/lib/analytics-events";
import { Button } from "@/components/ui/Button";
import type { DbBrand, DbProduct } from "@/lib/db-types";

export function AddToCartButton({
  product,
  brand,
  compact = false,
}: {
  product: DbProduct;
  brand?: DbBrand | null;
  compact?: boolean;
}) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.status === "sold_out" || product.stock_qty === 0;

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brandName: brand?.name ?? "",
        accentColor: brand?.accent_color ?? "#d4af6a",
        image: product.images[0] ?? null,
        price: product.price,
        stockQty: product.stock_qty,
      },
      qty
    );
    trackAddToCart({
      item_id: product.id,
      item_name: product.name,
      item_brand: brand?.name,
      price: product.price,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  if (soldOut) {
    return (
      <Button variant="secondary" size="lg" disabled className="w-full">
        Sold Out
      </Button>
    );
  }

  if (compact) {
    return (
      <Button size="lg" className="w-full" onClick={handleAdd}>
        {added ? "Added to bag ✓" : "Add to bag"}
      </Button>
    );
  }

  return (
    <div className="flex w-full items-center gap-3 sm:w-auto sm:gap-4">
      <div className="flex min-h-11 items-center border border-[color:var(--hairline-strong)]">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="p-3.5 text-muted hover:text-accent"
          aria-label="Decrease quantity"
        >
          <Minus size={14} />
        </button>
        <span className="w-8 text-center text-sm">{qty}</span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(product.stock_qty, q + 1))}
          className="p-3.5 text-muted hover:text-accent"
          aria-label="Increase quantity"
        >
          <Plus size={14} />
        </button>
      </div>
      <Button size="lg" className="flex-1" onClick={handleAdd}>
        {added ? "Added to bag ✓" : "Add to bag"}
      </Button>
    </div>
  );
}
