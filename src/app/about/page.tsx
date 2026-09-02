import { ProductArt } from "@/components/ui/ProductArt";

export const metadata = { title: "About — ScaleVault" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
        Our Story
      </p>
      <h1 className="mt-1 font-display text-4xl uppercase tracking-wide text-foreground">
        About ScaleVault
      </h1>

      <div className="mt-10 grid gap-10 md:grid-cols-2 md:items-center">
        <div className="space-y-4 text-sm leading-relaxed text-foreground/80">
          <p>
            Every diecast car on a shelf is a story shrunk down to a few
            inches — a garage build, a record-breaking lap, a road trip that
            never happened but somehow feels real. ScaleVault started with a
            simple belief: collectors don&rsquo;t just want a model, they
            want to know why it matters.
          </p>
          <p>
            We&rsquo;re a small, India-based operation curating diecast and
            collectible cars across scales — from pocket-sized 1:64 tuner
            icons to shelf-dominating 1:18 muscle. Every listing comes with
            the history behind it, because we think that&rsquo;s half the
            reason to collect in the first place.
          </p>
          <p>
            We&rsquo;re just getting started, and we&rsquo;re building this
            with collectors, for collectors. Got a car you wish we stocked?
            Tell us on the <a href="/contact" className="text-accent underline">contact page</a>.
          </p>
        </div>
        <div className="aspect-square border border-border">
          <ProductArt accentColor="#e2622c" className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
