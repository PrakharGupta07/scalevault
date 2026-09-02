import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductBySlug, getRelatedProducts, getBrandsByIds } from "@/lib/queries";
import { ProductArt } from "@/components/ui/ProductArt";
import { BrandBadge } from "@/components/ui/BrandBadge";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import { ProductCard } from "@/components/shop/ProductCard";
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 text-xs text-muted">
        <Link href="/shop" className="hover:text-accent">
          Shop
        </Link>{" "}
        / <span className="text-foreground">{product.name}</span>
      </div>

      <div className="grid gap-14 md:grid-cols-2">
        <div className="relative aspect-[4/5] shadow-[0_28px_60px_-32px_rgba(0,0,0,0.7)]">
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProductArt accentColor={brand?.accent_color} className="h-full w-full" />
          )}
        </div>

        <div className="flex flex-col justify-center space-y-6">
          {brand && (
            <Link href={`/brand/${brand.slug}`}>
              <BrandBadge name={brand.name} accentColor={brand.accent_color} />
            </Link>
          )}
          <h1 className="font-display text-4xl uppercase leading-[1.05] tracking-wide text-foreground sm:text-5xl">
            {product.name}
          </h1>
          <p className="text-sm uppercase tracking-[0.2em] text-muted">
            Scale {product.scale}
            {product.is_limited_edition && " · Limited Edition"}
          </p>

          <div className="flex items-baseline gap-3">
            <span className="text-2xl text-foreground">
              {formatINR(product.price)}
            </span>
            {product.compare_at_price && (
              <span className="text-base text-muted line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
          </div>

          <p className="rule-accent font-serif-italic text-xl leading-snug text-foreground/90">
            &ldquo;{product.story_blurb}&rdquo;
          </p>

          <p className="max-w-md text-sm leading-relaxed text-muted">
            {product.description}
          </p>

          <p className="text-xs uppercase tracking-wide text-muted">
            {product.stock_qty > 0
              ? `${product.stock_qty} in stock`
              : "Currently unavailable"}
          </p>

          <AddToCartButton product={product} brand={brand} />

          <p className="text-xs text-muted">
            Free shipping over ₹799 · ₹49 flat rate below · Ships within
            India only · Delivery in 7–9 business days
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="mb-8 font-display text-xl uppercase tracking-wide text-foreground">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                brand={p.brand_id ? brandMap.get(p.brand_id) : null}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
