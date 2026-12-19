import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBrandBySlug, getProducts, getVariantsForProducts } from "@/lib/queries";
import { ProductCard } from "@/components/shop/ProductCard";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand not found — ScaleVault" };
  return {
    title: `${brand.name} diecast cars — ScaleVault`,
    description: brand.tagline || brand.description,
  };
}

export default async function BrandPage({ params }: { params: Params }) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  const brandProducts = await getProducts({ brandSlug: slug });
  const variantMap = await getVariantsForProducts(brandProducts.map((p) => p.id));

  return (
    <div>
      <section className="noir-hero relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: `radial-gradient(circle at 80% 30%, ${brand.accent_color}22, transparent 55%)` }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-24 lg:px-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">The marque</p>
          <h1 className="mt-4 font-display text-5xl leading-none text-foreground sm:text-7xl">
            <span className="text-gilded italic">{brand.name}</span>
          </h1>
          {brand.tagline && (
            <p className="mt-6 max-w-xl font-display text-2xl leading-snug text-foreground sm:text-3xl">{brand.tagline}</p>
          )}
          {brand.description && <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{brand.description}</p>}
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
            {brandProducts.length} {brandProducts.length === 1 ? "model" : "models"} in the vault
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {brandProducts.length === 0 ? (
          <div className="card-noir px-6 py-16 text-center">
            <p className="font-display text-3xl text-foreground">New {brand.name} castings are on their way.</p>
            <p className="mt-3 text-sm text-muted">Join the private list in the footer to hear first.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {brandProducts.map((product) => (
              <ProductCard key={product.id} product={product} brand={brand} variants={variantMap.get(product.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
