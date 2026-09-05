import Link from "next/link";
import type { DbBrand, DbProduct } from "@/lib/db-types";
import { ProductArt } from "@/components/ui/ProductArt";
import { formatINR } from "@/lib/format";

export function ProductCard({
  product,
  brand,
}: {
  product: DbProduct;
  brand?: DbBrand | null;
}) {
  const soldOut = product.status === "sold_out" || product.stock_qty === 0;

  return (
    <Link href={`/product/${product.slug}`} className="spotlight-card group block">
      <div className="relative aspect-[4/5] overflow-hidden border border-border">
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <ProductArt
            accentColor={brand?.accent_color}
            scale={product.scale}
            className="h-full w-full transition-transform duration-700 group-hover:scale-105"
          />
        )}

        {product.is_limited_edition && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.15em] text-accent-foreground">
            Limited
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {brand?.name} · {product.scale}
          </p>
          <h3 className="mt-1 truncate font-display text-2xl text-foreground group-hover:text-accent">
            {product.name}
          </h3>
        </div>
        <div className="flex shrink-0 items-baseline gap-2">
          <span className="whitespace-nowrap font-mono text-xs text-foreground">
            {formatINR(product.price)}
          </span>
          {product.compare_at_price && (
            <span className="whitespace-nowrap font-mono text-[10px] text-muted line-through">
              {formatINR(product.compare_at_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
