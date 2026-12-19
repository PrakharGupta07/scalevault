import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductBySlug, getRelatedProducts, getBrandsByIds } from "@/lib/queries";
import { ProductArt } from "@/components/ui/ProductArt";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import { ProductCard } from "@/components/shop/ProductCard";
import { formatINR } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE } from "@/lib/types";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found — ScaleVault" };
  return {
    title: `${product.name} ${product.scale} — ScaleVault`,
    description: product.story_blurb || product.description,
    openGraph: product.images[0] ? { images: [product.images[0]] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const brandIds = [product.brand_id, ...related.map((p) => p.brand_id)].filter((id): id is string => Boolean(id));
  const brandMap = await getBrandsByIds(brandIds);
  const brand = product.brand_id ? brandMap.get(product.brand_id) : undefined;
  const soldOut = product.status === "sold_out" || product.stock_qty === 0;
  const images = product.images.length > 0 ? product.images : [null];

  const specs = [
    { k: "Scale", v: product.scale },
    { k: "Brand", v: brand?.name ?? "—" },
    { k: "Edition", v: product.is_limited_edition ? "Limited" : "Open" },
    { k: "Body", v: "Diecast metal" },
    { k: "Stock", v: soldOut ? "Sold out" : `${product.stock_qty} pieces` },
    { k: "Ships", v: "Across India" },
  ];

  return (
    <div className="mx-auto max-w-7xl pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-16 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 px-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted sm:mb-10 sm:px-0">
        <Link href="/shop" className="hover:text-accent">Shop</Link>
        {brand && (
          <>
            <span className="mx-2 text-accent">/</span>
            <Link href={`/brand/${brand.slug}`} className="hover:text-accent">{brand.name}</Link>
          </>
        )}
      </nav>

      <div className="grid items-start gap-8 md:grid-cols-2 md:gap-16">
        {/* Gallery: swipe on phones, stacked on desktop */}
        <div className="min-w-0 md:sticky md:top-28">
          <div className="chip-rail snap-x snap-mandatory gap-0 md:flex md:flex-col md:gap-3 md:overflow-visible">
            {images.map((src, i) => (
              <div key={i} className="card-noir relative aspect-square w-full shrink-0 snap-center overflow-hidden md:aspect-[4/4.4]">
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt={`${product.name}, view ${i + 1}`} className="h-full w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
                ) : (
                  <ProductArt accentColor={brand?.accent_color} scale={product.scale} className="h-full w-full" />
                )}
              </div>
            ))}
          </div>
          {images.length > 1 && (
            <p className="mt-3 text-center font-mono text-[9.5px] uppercase tracking-[0.24em] text-muted md:hidden">
              Swipe · {images.length} views
            </p>
          )}
        </div>

        <div className="min-w-0 px-4 sm:px-0">
          {brand && (
            <Link href={`/brand/${brand.slug}`} className="font-mono text-[10.5px] uppercase tracking-[0.3em] text-accent">
              {brand.name}
            </Link>
          )}
          <h1 className="mt-3 font-display text-[40px] leading-[1.02] tracking-[-0.01em] text-foreground sm:text-6xl">
            {product.name}
          </h1>
          {product.story_blurb && (
            <p className="mt-5 max-w-[36ch] font-display text-xl italic leading-snug text-gilded sm:text-2xl">
              &ldquo;{product.story_blurb}&rdquo;
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-5 border-y border-border py-5">
            <span className="font-display text-3xl text-foreground">{formatINR(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="font-mono text-sm text-muted line-through">{formatINR(product.compare_at_price)}</span>
            )}
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {soldOut ? "Currently unavailable" : product.stock_qty <= 3 ? `Only ${product.stock_qty} left` : `${product.stock_qty} in stock`}
            </span>
            <div className="hidden w-full md:block lg:ml-auto lg:w-auto">
              <AddToCartButton product={product} brand={brand} />
            </div>
          </div>

          <div className="only-xmas block mt-5 border border-festive/50 bg-gradient-to-r from-[#2a0a0f] to-transparent px-4 py-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">Christmas gifting</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-foreground/85">
              Gift-wrapped at no extra cost. Add a note at checkout and we&rsquo;ll handwrite it on the card.
            </p>
          </div>

          <dl className="my-8 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3">
            {specs.map((s) => (
              <div key={s.k} className="bg-[#0e0e0e] px-4 py-4">
                <dt className="mb-1.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-muted">{s.k}</dt>
                <dd className="text-[15px] text-foreground">{s.v}</dd>
              </div>
            ))}
          </dl>

          {product.description && (
            <div className="max-w-[58ch]">
              <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.26em] text-accent">Why it matters</p>
              <p className="text-[15.5px] leading-relaxed text-foreground/85">{product.description}</p>
            </div>
          )}
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Free shipping over ₹{FREE_SHIPPING_THRESHOLD} · ₹{FLAT_SHIPPING_FEE} flat below · Ships within India · Delivery in 7–9 business days.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <p className="mb-6 px-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent sm:px-0">Sits well beside</p>
          <div className="chip-rail gap-3 px-4 sm:px-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible">
            {related.map((r) => (
              <div key={r.id} className="w-[44vw] max-w-[220px] md:w-auto md:max-w-none">
                <ProductCard product={r} brand={r.brand_id ? brandMap.get(r.brand_id) : null} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky buy bar, above the tab bar */}
      <div
        className="fixed inset-x-0 z-40 border-t border-accent/30 bg-[#0c0c0c]/95 px-4 py-3 backdrop-blur-xl md:hidden"
        style={{ bottom: "calc(64px + env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-4">
          <div className="min-w-0">
            <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted">{product.name}</p>
            <p className="font-display text-xl text-foreground">{formatINR(product.price)}</p>
          </div>
          <div className="ml-auto w-[52%]">
            <AddToCartButton product={product} brand={brand} compact />
          </div>
        </div>
      </div>
    </div>
  );
}
