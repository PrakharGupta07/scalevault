const CHAPTERS = [
  {
    number: "01",
    title: "The Obsession",
    body: "It starts small — a single car on a desk, caught in the light just right. Then another. Collectors don't chase plastic and die-cast metal; they chase the moment a full-size legend got shrunk down without losing an ounce of its character. We built ScaleVault for that obsession.",
  },
  {
    number: "02",
    title: "The Craft",
    body: "Every listing on this site carries more than a scale and a price. Before a car earns a place in the Vault, we dig into where it came from — the record it set, the garage it was born in, the driver who made it famous. Panel lines matter. So does provenance.",
  },
  {
    number: "03",
    title: "The Vault",
    body: "A collection is a promise kept over years, not a single purchase. That's why every order is packed like it matters, catalogued with care, and backed by a team that actually answers when you write in. Welcome to the Vault — build something worth telling stories about.",
  },
];

export function StorySection() {
  return (
    <section id="story" className="relative overflow-hidden border-b border-border bg-surface">
      <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8">
        <p className="rule-accent font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
          The ScaleVault Story
        </p>
        <h2 className="text-balance mt-6 max-w-2xl font-serif-italic text-3xl leading-tight text-foreground sm:text-4xl">
          Not just models — memories, cast in metal.
        </h2>

        <div className="mt-20 space-y-20">
          {CHAPTERS.map((chapter, i) => (
            <div
              key={chapter.number}
              data-reveal
              className={`relative grid gap-6 md:grid-cols-12 md:items-start ${
                i % 2 === 1 ? "md:text-right" : ""
              }`}
            >
              <span
                className={`pointer-events-none select-none font-display text-[7rem] leading-none text-foreground/[0.06] sm:text-[9rem] md:col-span-4 ${
                  i % 2 === 1 ? "md:order-2 md:text-right" : ""
                }`}
                aria-hidden
              >
                {chapter.number}
              </span>
              <div
                className={`md:col-span-8 ${
                  i % 2 === 1 ? "md:order-1" : ""
                } md:-mt-4`}
              >
                <h3 className="font-display text-3xl text-foreground">
                  {chapter.title}
                </h3>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:ml-auto">
                  {chapter.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
