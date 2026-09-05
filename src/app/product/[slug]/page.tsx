import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductBySlug, getRelatedProducts, getBrandsByIds } from "@/lib/queries";
import { ProductArt } from "@/components/ui/ProductArt";
import { BrandBadge } from "@/components/ui/BrandBadge";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import { DragRail } from "@/components/motion/DragRail";
import { formatINR } from "@/lib/format";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found — ScaleVault" };
  return {
    title: `${product.name} — ScaleVault`,
    description: product.description,
  };
}

const THUMBS = ["Front", "Rear 3/4", "Interior", "Base + plate"];

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const brandIds = [
    product.brand_id,
    ...related.map((p) => p.brand_id),
  ].filter((id): id is string => Boolean(id));
  const brandMap = await getBrandsByIds(brandIds);
  const brand = product.brand_id ? brandMap.get(product.brand_id) : undefined;

  const specs = [
    { k: "Scale", v: product.scale },
    { k: "Brand", v: brand?.name ?? "—" },
    { k: "Edition", v: product.is_limited_edition ? "Limited" : "Open" },
    { k: "Body", v: "Diecast metal" },
    { k: "Stock", v: `${product.stock_qty} pieces` },
    { k: "Ships from", v: "Mumbai, India" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="mb-10 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted hover:text-foreground"
      >
        ← Back to the showroom
      </Link>

      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
        <div className="min-w-0 md:sticky md:top-24">
          <div className="relative aspect-[4/4.4] overflow-hidden border border-border">
            {product.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <ProductArt accentColor={brand?.accent_color} scale={product.scale} className="h-full w-full" />
            )}
          </div>
          <div className="mt-2.5 grid grid-cols-4 gap-2.5">
            {THUMBS.map((t) => (
              <div
                key={t}
                className="hatch flex aspect-square items-center justify-center border border-border"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                  {t}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          {brand && (
            <Link href={`/brand/${brand.slug}`}>
              <BrandBadge name={brand.name} accentColor={brand.accent_color} />
            </Link>
          )}
          <h1 className="mt-3.5 font-display text-5xl leading-[1.02] tracking-tight text-foreground sm:text-6xl">
            {product.name}
          </h1>
          <p className="mt-5 max-w-[34ch] font-serif-italic text-2xl leading-snug text-accent">
            &ldquo;{product.story_blurb}&rdquo;
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-border py-5">
            <span className="font-mono text-xl text-foreground">
              {formatINR(product.price)}
            </span>
            {product.compare_at_price && (
              <span className="font-mono text-sm text-muted line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {product.stock_qty > 0 ? `${product.stock_qty} in stock` : "Currently unavailable"}
            </span>
            <div className="ml-auto">
              <AddToCartButton product={product} brand={brand} />
            </div>
          </div>

          <div className="my-8 grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
            {specs.map((s) => (
              <div key={s.k} className="bg-background px-4 py-4">
                <p className="mb-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted">
                  {s.k}
                </p>
                <p className="text-[15px] text-foreground">{s.v}</p>
              </div>
            ))}
          </div>

          <div className="max-w-[58ch]">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              Why it matters
            </p>
            <p className="text-base leading-relaxed text-foreground/85">
              {product.description}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Free shipping over ₹799 · ₹49 flat rate below · Ships within
              India only · Delivery in 7–9 business days.
            </p>
          </div>

          {related.length > 0 && (
            <div className="mt-14">
              <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                Sits well beside
              </p>
              <DragRail className="flex gap-3">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    href={`/product/${r.slug}`}
                    className="w-[168px] shrink-0"
                  >
                    <div className="aspect-[4/5] overflow-hidden border border-border">
                      {r.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.images[0]} alt={r.name} className="h-full w-full object-cover" />
                      ) : (
                        <ProductArt
                          accentColor={r.brand_id ? brandMap.get(r.brand_id)?.accent_color : undefined}
                          scale={r.scale}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                    <p className="mt-2.5 truncate text-[13.5px] text-foreground">{r.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted">
                      {formatINR(r.price)}
                    </p>
                  </Link>
                ))}
              </DragRail>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
