import Link from "next/link";
import type { DbBrand, DbProduct, DbProductVariant } from "@/lib/db-types";
import { ProductArt } from "@/components/ui/ProductArt";
import { formatINR } from "@/lib/format";

export function ProductCard({
  product,
  brand,
  priority = false,
  variants = [],
}: {
  product: DbProduct;
  brand?: DbBrand | null;
  priority?: boolean;
  variants?: DbProductVariant[];
}) {
  const soldOut = product.status === "sold_out" || product.stock_qty === 0;
  const onSale = product.compare_at_price && product.compare_at_price > product.price;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="card-noir relative aspect-[4/5] overflow-hidden">
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <ProductArt
            accentColor={brand?.accent_color}
            scale={product.scale}
            className="h-full w-full transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="scrim-bottom pointer-events-none absolute inset-x-0 bottom-0 h-1/3 opacity-60" />

        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
          {product.is_limited_edition && (
            <span className="bg-gilded px-2 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em]">
              Limited
            </span>
          )}
          {onSale && (
            <span className="bg-festive px-2 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#fbeed0]">
              Sale
            </span>
          )}
        </div>
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">Sold out</span>
          </div>
        )}
      </div>

      <div className="mt-3 sm:mt-4">
        <p className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-accent sm:text-[10px]">
          {brand?.name ?? "ScaleVault"} · {product.scale}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-[17px] leading-tight text-foreground transition-colors group-hover:text-accent sm:text-[21px]">
          {product.name}
        </h3>
        {variants.length > 1 && (
          <div className="mt-2 flex items-center gap-1.5" aria-label={`${variants.length} colours`}>
            {variants.slice(0, 5).map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3 w-3 rounded-full border border-white/25"
                style={{ background: v.swatch ?? "linear-gradient(135deg,#444,#999)" }}
              />
            ))}
            {variants.length > 5 && <span className="font-mono text-[10px] text-muted">+{variants.length - 5}</span>}
          </div>
        )}
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-[12.5px] text-foreground">{formatINR(product.price)}</span>
          {onSale && (
            <span className="font-mono text-[10.5px] text-muted line-through">
              {formatINR(product.compare_at_price!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
