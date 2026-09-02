export function PolicyLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
        ScaleVault
      </p>
      <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-xs text-muted">Last updated: {updated}</p>
      <div className="policy-content mt-10 space-y-6 text-sm leading-relaxed text-foreground/80 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-lg [&_h2]:uppercase [&_h2]:tracking-wide [&_h2]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_a]:text-accent [&_a]:underline">
        {children}
      </div>
    </div>
  );
}
