import { Suspense } from "react";
import { getProducts, getBrandsByIds, getBrands, getCategories } from "@/lib/queries";
import { ProductCard } from "@/components/shop/ProductCard";
import { ShopFilters } from "@/components/shop/ShopFilters";

type SearchParams = Promise<{
  brand?: string;
  category?: string;
  scale?: string;
  availability?: string;
  sort?: string;
}>;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const [brands, categories] = await Promise.all([getBrands(), getCategories()]);

  const products = await getProducts({
    brandSlug: params.brand,
    categorySlug: params.category,
    scale: params.scale,
    inStockOnly: params.availability === "in-stock",
    sort: params.sort as
      | "newest"
      | "price-asc"
      | "price-desc"
      | "featured"
      | undefined,
  });

  const brandIds = [
    ...new Set(products.map((p) => p.brand_id).filter((id): id is string => Boolean(id))),
  ];
  const brandMap = await getBrandsByIds(brandIds);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
          The Full Collection
        </p>
        <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-foreground">
          Shop All Cars
        </h1>
      </div>

      <Suspense fallback={<div className="h-14 border-b border-border" />}>
        <ShopFilters brands={brands} categories={categories} />
      </Suspense>

      <p className="py-6 text-sm text-muted">
        {products.length} {products.length === 1 ? "car" : "cars"} found
      </p>

      {products.length === 0 ? (
        <p className="py-20 text-center text-muted">
          No cars match those filters yet. Try widening your search.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              brand={product.brand_id ? brandMap.get(product.brand_id) : null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
