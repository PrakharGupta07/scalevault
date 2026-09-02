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
    <Link
      href={`/product/${product.slug}`}
      className="spotlight-card group relative block aspect-[3/4] overflow-hidden bg-surface shadow-[0_18px_36px_-24px_rgba(0,0,0,0.7)] transition-transform duration-500 hover:-translate-y-1.5"
    >
      {product.images[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.images[0]}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <ProductArt
          accentColor={brand?.accent_color}
          className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105"
        />
      )}

      <div className="scrim-bottom absolute inset-0" />

      {product.is_limited_edition && (
        <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 font-display text-[10px] uppercase tracking-[0.15em] text-accent-foreground">
          Limited
        </span>
      )}
      {soldOut && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60">
          <span className="font-display text-xs uppercase tracking-[0.2em] text-muted">
            Sold Out
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 space-y-1 p-4">
        <p className="font-display text-[10px] uppercase tracking-[0.18em] text-muted">
          {brand?.name} · {product.scale}
        </p>
        <h3 className="font-display text-lg uppercase leading-tight tracking-wide text-foreground">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="text-base text-foreground">
            {formatINR(product.price)}
          </span>
          {product.compare_at_price && (
            <span className="text-xs text-muted line-through">
              {formatINR(product.compare_at_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
