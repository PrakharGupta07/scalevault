export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
        ScaleVault
      </p>
      <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted">{subtitle}</p>
      <div className="mt-8 border border-border bg-surface p-6">{children}</div>
    </div>
  );
}

export const authInputClasses =
  "w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none";
