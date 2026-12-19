import Link from "next/link";

export const metadata = { title: "Offline — ScaleVault" };

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 py-20 text-center">
      <span className="text-gilded font-display text-7xl italic">SV</span>
      <h1 className="mt-6 font-display text-3xl text-foreground">You&rsquo;re offline</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        The vault needs a connection to show live prices and stock. Reconnect and try again.
      </p>
      <Link href="/" className="mt-8 border-b border-accent pb-1 font-mono text-[10.5px] uppercase tracking-[0.24em] text-accent">
        Try again
      </Link>
    </div>
  );
}
