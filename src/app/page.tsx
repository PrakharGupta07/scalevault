import Link from "next/link";
import {
  getBrands,
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getBrandsByIds,
  getScaleCounts,
  getVariantsForProducts,
} from "@/lib/queries";
import { ProductArt } from "@/components/ui/ProductArt";
import { buttonClasses } from "@/components/ui/Button";
import { ProductCard } from "@/components/shop/ProductCard";
import { Snowfall } from "@/components/season/Snowfall";
import { formatINR } from "@/lib/format";

const SCALE_GUIDE = [
  { scale: "1:64", size: "About 7 cm", note: "The collector standard. A whole grid on one shelf." },
  { scale: "1:43", size: "About 10 cm", note: "The classic racing display size." },
  { scale: "1:24", size: "About 19 cm", note: "Opening doors, finer detail." },
  { scale: "1:18", size: "About 25 cm", note: "The centrepiece of any shelf." },
];

const GIFT_BANDS = [
  { n: "01", title: "Under ₹1,000", note: "Stocking fillers: 1:64 favourites.", href: "/shop?price=0-1000" },
  { n: "02", title: "₹1,000 – ₹2,500", note: "For the collector: Mini GT, Inno64.", href: "/shop?price=1000-2500" },
  { n: "03", title: "₹2,500 and up", note: "The showpiece: 1:24 and 1:18.", href: "/shop?price=2500-" },
  { n: "04", title: "Limited editions", note: "One-run castings that won't come back.", href: "/shop?edition=limited" },
];

export default async function HomePage() {
  const [brands, categories, featured, newArrivals, scaleCounts] = await Promise.all([
    getBrands(),
    getCategories(),
    getFeaturedProducts(4),
    getNewArrivals(8),
    getScaleCounts(),
  ]);

  const brandIds = [
    ...new Set([...featured, ...newArrivals].map((p) => p.brand_id).filter((id): id is string => Boolean(id))),
  ];
  const [brandMap, variantMap] = await Promise.all([
    getBrandsByIds(brandIds),
    getVariantsForProducts(newArrivals.map((p) => p.id)),
  ]);
  const hero = featured[0] ?? newArrivals[0];
  const heroBrand = hero?.brand_id ? brandMap.get(hero.brand_id) : undefined;
  const totalLive = [...scaleCounts.values()].reduce((a, b) => a + b, 0);

  return (
    <div className="overflow-x-clip">
      {/* ── Hero ── */}
      <section className="noir-hero relative isolate overflow-hidden border-b border-border">
        <Snowfall />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:gap-12 md:pb-24 md:pt-20 lg:px-8">
          <div className="reveal min-w-0">
            <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.32em] text-accent">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-accent" />
              <span className="only-std">Noir · The black edition</span>
              <span className="only-xmas">The Winter Edit · Noir Noël</span>
            </p>

            <h1 className="mt-6 text-balance font-display text-[44px] leading-[0.98] tracking-[-0.01em] text-foreground sm:text-7xl lg:text-[88px]">
              <span className="only-std">
                Legends, cast in metal.{" "}
                <em className="text-gilded text-gilded-animate italic">Lit like a showroom.</em>
              </span>
              <span className="only-xmas">
                Gift a legend{" "}
                <em className="text-gilded text-gilded-animate italic">this Christmas.</em>
              </span>
            </h1>

            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
              <span className="only-std">
                Diecast from Mini GT, Inno64, Tarmac Works and more, chosen one by one and shipped across India.
              </span>
              <span className="only-xmas">
                Diecast for every car lover on your list: gift-wrapped, boxed and delivered across India.
              </span>
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className={`${buttonClasses("primary", "lg")} only-std`}>
                Enter the vault
              </Link>
              <Link href="/shop?sort=newest" className={`${buttonClasses("secondary", "lg")} only-std`}>
                This week&rsquo;s arrivals
              </Link>
              <Link href="/shop?sort=featured" className={`${buttonClasses("primary", "lg")} only-xmas`}>
                Shop the gift guide
              </Link>
              <Link href="/shop?price=0-1000" className={`${buttonClasses("secondary", "lg")} only-xmas`}>
                Gifts under ₹1,000
              </Link>
            </div>

            {totalLive > 0 && (
              <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                {totalLive} models in the vault · {brands.length} marques
              </p>
            )}
          </div>

          {/* Showpiece */}
          <div className="relative mx-auto w-full max-w-md md:max-w-none">
            <div className="absolute -inset-6 rounded-full bg-[radial-gradient(closest-side,rgba(212,175,106,0.22),transparent)] blur-2xl" aria-hidden />
            {hero ? (
              <Link href={`/product/${hero.slug}`} className="float-slow group relative block">
                <div className="card-noir relative aspect-[4/4.2] overflow-hidden">
                  {hero.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={hero.images[0]}
                      alt={hero.name}
                      fetchPriority="high"
                      className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                  ) : (
                    <ProductArt accentColor={heroBrand?.accent_color} scale={hero.scale} label={hero.name} className="h-full w-full" />
                  )}
                  <div className="scrim-bottom absolute inset-0" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-accent">
                      <span className="only-std">Featured · {heroBrand?.name ?? "ScaleVault"}</span>
                      <span className="only-xmas">Gift pick · {heroBrand?.name ?? "ScaleVault"}</span>
                    </p>
                    <p className="mt-1 font-display text-2xl leading-tight text-foreground">{hero.name}</p>
                    <p className="mt-1 font-mono text-xs text-foreground/80">
                      {hero.scale} · {formatINR(hero.price)}
                    </p>
                  </div>
                </div>
                <span className="only-xmas absolute -right-2 -top-3 rotate-6 bg-gradient-to-br from-[#d0303f] to-[#7d1320] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#fbeed0] shadow-lg">
                  Gift wrapped
                </span>
              </Link>
            ) : (
              <div className="float-slow card-noir relative flex aspect-[4/4.2] flex-col items-center justify-center overflow-hidden text-center">
                <div className="hatch absolute inset-0" />
                <span className="text-gilded relative font-display text-[120px] italic leading-none">SV</span>
                <p className="relative mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                  The next drop is being photographed
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Marques ── */}
      {brands.length > 0 && (
        <div id="brands" className="marquee-row overflow-hidden border-b border-border bg-[#080808] py-5">
          <div className="marquee-track flex w-max gap-14 whitespace-nowrap">
            {[...brands, ...brands].map((brand, i) => (
              <Link
                key={`${brand.id}-${i}`}
                href={`/brand/${brand.slug}`}
                className="font-display text-xl italic text-foreground/70 transition-colors hover:text-accent"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── Arrivals ── */}
      <section className="mx-auto max-w-7xl py-14 sm:py-20" data-reveal>
        <SectionHead
          eyebrow="No. 01 · The vault"
          title={<><span className="only-std">This week&rsquo;s arrivals</span><span className="only-xmas">Under the tree this year</span></>}
          href="/shop?sort=newest"
        />
        {newArrivals.length > 0 ? (
          <div className="chip-rail gap-3 px-4 pb-2 sm:px-6 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible lg:px-8">
            {newArrivals.slice(0, 8).map((p, i) => (
              <div key={p.id} className="w-[64vw] max-w-[280px] md:w-auto md:max-w-none">
                <ProductCard product={p} brand={p.brand_id ? brandMap.get(p.brand_id) : null} priority={i < 2} variants={variantMap.get(p.id)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="chip-rail gap-3 px-4 sm:px-6 md:grid md:grid-cols-4 md:gap-5 lg:px-8">
            {["Mini GT", "Inno64", "Tarmac Works", "Kaido House"].map((b) => (
              <div key={b} className="w-[64vw] max-w-[280px] md:w-auto md:max-w-none">
                <div className="card-noir hatch aspect-[4/5]" />
                <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-accent">{b}</p>
                <p className="mt-1 font-display text-lg text-foreground/70">Arriving soon</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Christmas: gifts by budget ── */}
      <section className="only-xmas block border-y border-border bg-gradient-to-br from-[#1a0b0e] via-[#0e0a0a] to-[#0a0a0a]">
        <div className="relative mx-auto max-w-7xl overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Snowfall count={22} />
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">No. 02 · The gift guide</p>
          <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">Gifts by budget</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {GIFT_BANDS.map((g) => (
              <Link key={g.n} href={g.href} className="card-noir group flex min-h-40 flex-col justify-between p-4 sm:min-h-48 sm:p-6">
                <span className="text-gilded font-display text-4xl italic sm:text-5xl">{g.n}</span>
                <span>
                  <span className="block font-display text-xl leading-tight text-foreground group-hover:text-accent sm:text-2xl">{g.title}</span>
                  <span className="mt-1.5 block text-[12.5px] leading-snug text-muted">{g.note}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Scales ── */}
      <section id="scales" className="border-b border-border bg-gradient-to-b from-[#111] to-[#0a0a0a]" data-reveal>
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 sm:py-20 lg:px-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">By scale</p>
          <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">Choose your proportion</h2>
          <div className="mt-10 grid grid-cols-2 gap-px border border-border bg-border text-left lg:grid-cols-4">
            {SCALE_GUIDE.map((s) => {
              const n = scaleCounts.get(s.scale) ?? 0;
              return (
                <Link key={s.scale} href={`/shop?scale=${encodeURIComponent(s.scale)}`} className="group bg-[#0e0e0e] p-5 transition-colors hover:bg-[#151515] sm:p-7">
                  <span className="text-gilded font-display text-5xl sm:text-6xl" style={{ fontVariationSettings: "'opsz' 12" }}>
                    {s.scale}
                  </span>
                  <span className="mt-3 block font-mono text-[9.5px] uppercase tracking-[0.22em] text-foreground">{s.size}</span>
                  <span className="mt-2 block text-[13px] leading-snug text-muted">{s.note}</span>
                  <span className="mt-4 block font-mono text-[9.5px] uppercase tracking-[0.22em] text-accent">
                    {n > 0 ? `${n} in stock →` : "Browse →"}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Collections ── */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl py-14 sm:py-20" data-reveal>
          <SectionHead eyebrow="No. 03 · Collections" title="Collections with a plot" href="/shop" />
          <div className="chip-rail gap-3 px-4 pb-2 sm:px-6 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible lg:px-8">
            {categories.slice(0, 6).map((c, i) => (
              <Link
                key={c.id}
                href={`/shop?category=${c.slug}`}
                className="card-noir hatch group relative flex min-h-[220px] w-[74vw] max-w-[320px] flex-col justify-end p-5 md:min-h-[260px] md:w-auto md:max-w-none"
              >
                <span className="absolute right-5 top-4 font-display text-5xl italic text-foreground/[0.07]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-2xl leading-tight text-foreground group-hover:text-accent sm:text-3xl">{c.name}</h3>
                {c.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{c.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Story ── */}
      <section className="border-y border-border bg-[#0d0d0d]" data-reveal>
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2 md:gap-16 lg:px-8">
          <div className="card-noir hatch aspect-[16/11]" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">The journal</p>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
              Every model arrives with <em className="text-gilded italic">its story.</em>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              The race it won, the era it ended, the tooling that made it. Panel lines matter. So does provenance.
            </p>
            <Link href="/about" className="mt-7 inline-block border-b border-accent pb-1 font-mono text-[10.5px] uppercase tracking-[0.24em] text-accent">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* ── Private list ── */}
      <section className="relative overflow-hidden" data-reveal>
        <div className="absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_100%,rgba(212,175,106,0.12),transparent)]" aria-hidden />
        <div className="relative mx-auto max-w-2xl px-4 py-16 text-center sm:py-24">
          <h2 className="font-display text-4xl text-foreground sm:text-5xl">
            <span className="only-std">Join the private list</span>
            <span className="only-xmas">First word on the winter drops</span>
          </h2>
          <p className="mt-3 text-sm text-muted">First access to limited releases and restocks. One email a month.</p>
          <form action="/contact" className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              name="email"
              required
              placeholder="Your email"
              aria-label="Email address"
              className="min-h-12 flex-1 border border-[color:var(--hairline-strong)] bg-[#111] px-4 text-[15px] text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button type="submit" className={buttonClasses("primary", "lg")}>Join</button>
          </form>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title, href }: { eyebrow: string; title: React.ReactNode; href: string }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-6 px-4 sm:mb-9 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">{eyebrow}</p>
        <h2 className="mt-3 font-display text-[34px] leading-[1.02] text-foreground sm:text-5xl">{title}</h2>
      </div>
      <Link href={href} className="shrink-0 border-b border-accent/60 pb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
        View all
      </Link>
    </div>
  );
}
