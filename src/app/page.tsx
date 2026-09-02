import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getBrands,
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getBrandsByIds,
} from "@/lib/queries";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductArt } from "@/components/ui/ProductArt";
import { buttonClasses } from "@/components/ui/Button";
import { StorySection } from "@/components/home/StorySection";
import { formatINR } from "@/lib/format";

export default async function HomePage() {
  const [brands, categories, featured, newArrivals] = await Promise.all([
    getBrands(),
    getCategories(),
    getFeaturedProducts(4),
    getNewArrivals(8),
  ]);

  const brandIds = [
    ...new Set(
      [...featured, ...newArrivals]
        .map((p) => p.brand_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  const brandMap = await getBrandsByIds(brandIds);
  const marqueeBrands = [...brands, ...brands];

  return (
    <div>
      {/* Hero */}
      <section className="grain relative flex min-h-[92vh] items-center overflow-hidden border-b border-border">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 82% 20%, rgba(226,98,44,0.18), transparent 55%), radial-gradient(circle at 10% 85%, rgba(79,143,95,0.10), transparent 50%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(226,98,44,0.08), transparent)",
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="reveal max-w-3xl">
            <p className="rule-accent font-display text-xs uppercase tracking-[0.35em] text-accent">
              Every model has a story
            </p>
            <h1 className="text-balance mt-6 font-display text-[13vw] uppercase leading-[0.92] tracking-tight text-foreground sm:text-[7.5rem] lg:text-[8.5rem]">
              Miniature
              <br />
              legends.
            </h1>
            <p className="mt-8 max-w-md text-base leading-relaxed text-muted">
              From garage-built muscle to championship grids — ScaleVault
              curates diecast and collectible cars with the history behind
              every panel line. Shipped carefully, across India.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/shop" className={buttonClasses("primary", "lg")}>
                Explore the Vault <ArrowRight size={16} />
              </Link>
              <Link href="#story" className={buttonClasses("ghost", "lg")}>
                Read Our Story
              </Link>
            </div>
          </div>
        </div>

        {brands.length > 0 && (
          <div className="marquee-row absolute inset-x-0 bottom-0 overflow-hidden border-t border-border bg-background/60 py-4 backdrop-blur-sm">
            <div className="marquee-track flex w-max gap-16 whitespace-nowrap">
              {marqueeBrands.map((brand, i) => (
                <span
                  key={`${brand.id}-${i}`}
                  className="font-display text-sm uppercase tracking-[0.3em] text-muted/70"
                >
                  {brand.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Editorial story section */}
      <StorySection />

      {/* Featured stories */}
      {featured.length > 0 && (
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <p className="rule-accent font-display text-xs uppercase tracking-[0.25em] text-accent">
              Featured Stories
            </p>
            <h2 className="mt-4 max-w-lg font-display text-3xl uppercase leading-tight tracking-wide text-foreground sm:text-4xl">
              Cars with a past worth reading.
            </h2>

            <div className="mt-14 space-y-6">
              {featured.map((product, i) => {
                const brand = product.brand_id
                  ? brandMap.get(product.brand_id)
                  : undefined;
                const reverse = i % 2 === 1;
                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    className={`group relative flex flex-col overflow-hidden bg-foreground text-background md:min-h-[420px] md:flex-row md:items-stretch ${reverse ? "md:flex-row-reverse" : ""}`}
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-center font-display uppercase leading-none tracking-tight text-background/[0.06]"
                      style={{ fontSize: "clamp(4rem, 13vw, 10.5rem)" }}
                    >
                      {product.name}
                    </span>

                    <div className="relative z-10 flex flex-1 flex-col justify-center gap-4 p-8 md:max-w-md md:p-14">
                      <span
                        className="font-display text-[10px] uppercase tracking-[0.25em]"
                        style={{ color: brand?.accent_color ?? "#e2622c" }}
                      >
                        {String(i + 1).padStart(2, "0")} — {brand?.name}
                      </span>
                      <h3 className="font-display text-2xl uppercase leading-tight tracking-wide text-background sm:text-3xl">
                        {product.name}
                      </h3>
                      <p className="font-serif-italic text-base leading-snug text-background/70">
                        &ldquo;{product.story_blurb}&rdquo;
                      </p>
                      <span className="text-lg text-background">
                        {formatINR(product.price)}
                      </span>
                      <div className="mt-2 flex flex-wrap gap-3">
                        <span className={buttonClasses("primary", "md")}>
                          View Details
                        </span>
                        <span className="inline-flex items-center gap-2 border border-background/20 px-5 py-2.5 font-display text-sm uppercase tracking-[0.12em] text-background transition-colors group-hover:border-accent group-hover:text-accent">
                          Scale {product.scale}
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 aspect-[4/3] flex-1 md:aspect-auto md:h-auto">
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
                          className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Shop by category */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="rule-accent font-display text-xs uppercase tracking-[0.25em] text-accent">
            Collections
          </p>
          <h2 className="mt-4 max-w-lg font-display text-3xl uppercase leading-tight tracking-wide text-foreground sm:text-4xl">
            Shop by category.
          </h2>

          <div className="spotlight-group mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="spotlight-card group relative flex aspect-[3/4] flex-col justify-end overflow-hidden bg-background"
              >
                <ProductArt
                  accentColor="#9a978f"
                  className="absolute inset-0 h-full w-full opacity-50 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="scrim-bottom absolute inset-0" />
                <div className="relative p-5">
                  <h3 className="font-display text-lg uppercase leading-tight tracking-wide text-foreground group-hover:text-accent">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="rule-accent font-display text-xs uppercase tracking-[0.25em] text-accent">
                Just In
              </p>
              <h2 className="mt-4 font-display text-3xl uppercase tracking-wide text-foreground sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-display text-xs uppercase tracking-[0.15em] text-muted hover:text-accent"
            >
              View All →
            </Link>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                brand={product.brand_id ? brandMap.get(product.brand_id) : null}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
