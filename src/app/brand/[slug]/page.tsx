import { notFound } from "next/navigation";
import { getBrandBySlug, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/shop/ProductCard";

type Params = Promise<{ slug: string }>;

export default async function BrandPage({ params }: { params: Params }) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  const brandProducts = await getProducts({ brandSlug: slug });

  return (
    <div>
      <section className="grain relative overflow-hidden border-b border-border">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 75% 30%, ${brand.accent_color}22, transparent 55%)`,
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <span
            className="inline-block border px-4 py-2 font-display text-sm uppercase tracking-[0.25em]"
            style={{ borderColor: `${brand.accent_color}66`, color: brand.accent_color }}
          >
            {brand.name}
          </span>
          <p className="mt-6 max-w-xl font-display text-2xl uppercase tracking-wide text-foreground">
            {brand.tagline}
          </p>
          <p className="mt-4 max-w-xl text-sm text-muted">
            {brand.description}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {brandProducts.length === 0 ? (
          <p className="text-muted">No cars listed from this brand yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {brandProducts.map((product) => (
              <ProductCard key={product.id} product={product} brand={brand} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
