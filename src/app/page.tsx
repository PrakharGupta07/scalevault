import Link from "next/link";
import {
  getBrands,
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getBrandsByIds,
} from "@/lib/queries";
import { ProductArt } from "@/components/ui/ProductArt";
import { buttonClasses } from "@/components/ui/Button";
import { StorySection } from "@/components/home/StorySection";
import { DragRail } from "@/components/motion/DragRail";
import { formatINR } from "@/lib/format";

export default async function HomePage() {
  const [brands, categories, featured, newArrivals] = await Promise.all([
    getBrands(),
    getCategories(),
    getFeaturedProducts(4),
    getNewArrivals(10),
  ]);

  const brandIds = [
    ...new Set(
      [...featured, ...newArrivals]
        .map((p) => p.brand_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  const brandMap = await getBrandsByIds(brandIds);
  const shelf = newArrivals.length > 0 ? newArrivals : featured;
  const hero = featured[0] ?? newArrivals[0];
  const heroBrand = hero?.brand_id ? brandMap.get(hero.brand_id) : undefined;
  const scales = [...new Set(shelf.map((p) => p.scale))].slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="grid grid-cols-1 items-end gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:gap-14 lg:px-8 lg:py-20">
        <div className="min-w-0">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.26em] text-muted">
            Curated scale models · Shipped across India
          </p>
          <h1 className="text-balance font-display text-[13vw] leading-[0.92] tracking-tight text-foreground sm:text-[5.5rem] lg:text-[6.5rem]">
            A shelf is a <em className="font-serif-italic text-accent">garage</em>{" "}
            you can actually afford.
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-muted">
            Every model on ScaleVault arrives with the reason it matters —
            the race it won, the era it ended, the tooling that made it.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/shop" className={buttonClasses("primary", "lg")}>
              Enter the showroom
            </Link>
            <Link href="#showroom" className={buttonClasses("secondary", "lg")}>
              This week&rsquo;s drop
            </Link>
          </div>
        </div>

        {hero && (
          <Link
            href={`/product/${hero.slug}`}
            data-reveal
            className="group relative block aspect-[4/3.4] min-w-0 overflow-hidden border border-border"
          >
            {hero.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hero.images[0]}
                alt={hero.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <ProductArt
                accentColor={heroBrand?.accent_color}
                scale={hero.scale}
                label={`${heroBrand?.name ?? "ScaleVault"} · ${hero.name}`}
                className="h-full w-full"
              />
            )}
            <span className="absolute right-4 top-4 bg-accent px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-accent-foreground">
              Featured
            </span>
          </Link>
        )}
      </section>

      {brands.length > 0 && (
        <div className="marquee-row overflow-hidden border-y border-border bg-surface py-4">
          <div className="marquee-track flex w-max gap-16 whitespace-nowrap">
            {[...brands, ...brands].map((brand, i) => (
              <span
                key={`${brand.id}-${i}`}
                className="font-mono text-xs uppercase tracking-[0.28em] text-muted"
              >
                {brand.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* The Showroom — drag-scroll rail */}
      {shelf.length > 0 && (
        <section id="showroom" className="py-14 sm:py-20">
          <div className="mb-6 flex items-baseline justify-between gap-6 px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl text-foreground sm:text-4xl">
              The Showroom
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Drag sideways →
            </span>
          </div>
          <DragRail className="flex gap-5 px-4 pb-3 sm:px-6 lg:px-8">
            {shelf.map((product) => {
              const brand = product.brand_id ? brandMap.get(product.brand_id) : undefined;
              return (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="w-[clamp(240px,27vw,340px)] shrink-0"
                  style={{ scrollSnapAlign: "start" }}
                >
                  <div className="relative aspect-[4/5] overflow-hidden border border-border">
                    {product.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ProductArt
                        accentColor={brand?.accent_color}
                        scale={product.scale}
                        className="h-full w-full"
                      />
                    )}
                    {product.is_limited_edition && (
                      <span className="absolute right-3 top-3 bg-foreground px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-background">
                        Limited
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                        {brand?.name}
                      </p>
                      <p className="mt-1 truncate font-display text-2xl text-foreground">
                        {product.name}
                      </p>
                    </div>
                    <span className="whitespace-nowrap font-mono text-xs text-foreground">
                      {formatINR(product.price)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                    {product.story_blurb}
                  </p>
                </Link>
              );
            })}
          </DragRail>
        </section>
      )}

      {/* Editorial story section */}
      <StorySection />

      {/* Browse by */}
      <section data-reveal className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="grid grid-cols-1 gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-background px-6 py-8">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              Browse by scale
            </p>
            <div className="flex flex-col gap-2.5 font-display text-2xl leading-none text-foreground">
              {scales.map((s) => (
                <Link
                  key={s}
                  href={`/shop?scale=${encodeURIComponent(s)}`}
                  className="hover:text-accent"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
          <div className="bg-background px-6 py-8">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              By marque
            </p>
            <div className="flex flex-wrap gap-2">
              {brands.slice(0, 6).map((brand) => (
                <Link
                  key={brand.id}
                  href={`/brand/${brand.slug}`}
                  className="rounded-full border border-border px-3 py-1.5 text-[13px] text-foreground/80 hover:border-accent hover:text-accent"
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="bg-background px-6 py-8">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              By collection
            </p>
            <div className="flex flex-col gap-2.5 text-[15px] text-foreground/80">
              {categories.slice(0, 5).map((c) => (
                <Link key={c.id} href={`/shop?category=${c.slug}`} className="hover:text-accent">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="bg-background px-6 py-8">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              By status
            </p>
            <div className="flex flex-col gap-2.5 font-mono text-[12.5px] uppercase tracking-[0.06em] text-foreground/80">
              <Link href="/shop?sort=newest" className="hover:text-accent">
                Just landed
              </Link>
              <Link href="/shop" className="hover:text-accent">
                Limited edition
              </Link>
              <Link href="/shop?availability=in-stock" className="hover:text-accent">
                In stock now
              </Link>
              <Link href="/shop?sort=price-desc" className="hover:text-accent">
                Premium pieces
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Collections */}
      {categories.length > 0 && (
        <section data-reveal className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mb-6 flex items-baseline justify-between gap-6 border-t border-border pt-8">
            <h2 className="font-display text-3xl text-foreground sm:text-4xl">
              Collections with a plot
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              {categories.length} live
            </span>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="hatch group relative flex min-h-[300px] flex-col justify-end border border-border p-6"
              >
                <h3 className="font-display text-3xl leading-[1.05] text-foreground group-hover:text-accent">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* The Vault — featured/limited pieces */}
      {featured.length > 0 && (
        <section data-reveal className="px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8">
          <div
            className="border p-6 sm:p-10"
            style={{
              borderColor: "rgba(123,97,66,0.3)",
              background:
                "linear-gradient(180deg, rgba(123,97,66,0.06), rgba(123,97,66,0) 60%)",
            }}
          >
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                  Authenticated · Sealed · Photographed on arrival
                </p>
                <h2 className="font-display text-4xl text-foreground sm:text-5xl">
                  The Vault
                </h2>
              </div>
              <p className="max-w-[38ch] text-[14.5px] leading-relaxed text-muted">
                A short list of pieces we vouch for personally — one of each,
                priced once, gone once.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => {
                const brand = product.brand_id ? brandMap.get(product.brand_id) : undefined;
                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    className="flex flex-col gap-3.5 bg-background p-5 hover:bg-surface"
                  >
                    <div className="aspect-[16/11] overflow-hidden border border-border">
                      {product.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ProductArt
                          accentColor={brand?.accent_color}
                          scale={product.scale}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[15px] leading-tight text-foreground">
                        {product.name}
                      </span>
                      <span className="whitespace-nowrap font-mono text-xs text-accent">
                        {formatINR(product.price)}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      {product.stock_qty} in stock
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
