import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getProducts, getBrandsByIds, getBrands, getCategories, getVariantsForProducts } from "@/lib/queries";
import { ProductCard } from "@/components/shop/ProductCard";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { PRICE_BANDS } from "@/lib/price-bands";
import { buttonClasses } from "@/components/ui/Button";

type SearchParams = Promise<{
  brand?: string;
  category?: string;
  scale?: string;
  availability?: string;
  sort?: string;
  q?: string;
  price?: string;
  edition?: string;
}>;

export const metadata: Metadata = {
  title: "Shop diecast cars — ScaleVault",
  description:
    "Browse hand-picked diecast and collectible cars from Mini GT, Tarmac Works, Inno64 and more. Filter by scale, price and brand. Shipped across India.",
};

function parsePrice(band?: string) {
  if (!band) return {};
  const [min, max] = band.split("-");
  return {
    minPrice: min ? Number(min) : undefined,
    maxPrice: max ? Number(max) : undefined,
  };
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [brands, categories] = await Promise.all([getBrands(), getCategories()]);

  const products = await getProducts({
    brandSlug: params.brand,
    categorySlug: params.category,
    scale: params.scale,
    inStockOnly: params.availability === "in-stock",
    limitedOnly: params.edition === "limited",
    q: params.q,
    ...parsePrice(params.price),
    sort: params.sort as "newest" | "price-asc" | "price-desc" | "featured" | undefined,
  });

  const brandIds = [...new Set(products.map((p) => p.brand_id).filter((id): id is string => Boolean(id)))];
  const [brandMap, variantMap] = await Promise.all([
    getBrandsByIds(brandIds),
    getVariantsForProducts(products.map((p) => p.id)),
  ]);

  const brandName = params.brand ? brands.find((b) => b.slug === params.brand)?.name : undefined;
  const categoryName = params.category ? categories.find((c) => c.slug === params.category)?.name : undefined;
  const priceLabel = PRICE_BANDS.find((p) => p.value === params.price)?.label;
  const title = params.q
    ? `“${params.q}”`
    : brandName ?? categoryName ?? (params.scale ? `${params.scale} scale` : priceLabel ?? "The full collection");

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <div className="mb-6 sm:mb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          <span className="only-std">The Vault</span>
          <span className="only-xmas">The Winter Edit</span>
        </p>
        <h1 className="mt-3 font-display text-[40px] leading-[1.02] text-foreground sm:text-6xl">{title}</h1>
      </div>

      <Suspense fallback={<div className="h-14 border-b border-border" />}>
        <ShopFilters brands={brands} categories={categories} resultCount={products.length} />
      </Suspense>

      <p className="py-5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted sm:py-6">
        {products.length} {products.length === 1 ? "model" : "models"}
      </p>

      {products.length === 0 ? (
        <div className="card-noir px-6 py-16 text-center sm:py-24">
          <p className="font-display text-3xl text-foreground">Nothing on this shelf yet.</p>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
            New castings land every week. Widen the filters, or see everything we have right now.
          </p>
          <Link href="/shop" className={`${buttonClasses("primary", "lg")} mt-8`}>
            See all models
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={i < 4}
              variants={variantMap.get(product.id)}
              brand={product.brand_id ? brandMap.get(product.brand_id) : null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
