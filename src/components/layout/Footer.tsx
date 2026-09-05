import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <p className="max-w-[20ch] font-display text-2xl leading-[1.05] text-foreground">
            Own fewer. Know each one.
          </p>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            ScaleVault · India
          </p>
        </div>

        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Shop
          </p>
          <ul className="space-y-2.5 text-sm text-foreground/80">
            <li>
              <Link href="/shop" className="hover:text-accent">
                All Cars
              </Link>
            </li>
            <li>
              <Link href="/#brands" className="hover:text-accent">
                Brands
              </Link>
            </li>
            <li>
              <Link href="/account/orders" className="hover:text-accent">
                Track Order
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Help
          </p>
          <ul className="space-y-2.5 text-sm text-foreground/80">
            <li>
              <Link href="/policies/shipping-returns" className="hover:text-accent">
                Shipping &amp; Returns
              </Link>
            </li>
            <li>
              <Link href="/policies/terms" className="hover:text-accent">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy" className="hover:text-accent">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-accent">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            One email a month
          </p>
          <div className="mt-3.5 flex items-center gap-3 border-b border-border py-3">
            <span className="flex-1 text-sm text-muted">you@email.com</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              Join
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            New arrivals, restocks, and the odd story worth telling.
          </p>
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 text-center font-mono text-[10px] uppercase tracking-[0.15em] text-muted sm:px-6 lg:px-8">
        © {new Date().getFullYear()} ScaleVault. Ships across India only.
      </div>
    </footer>
  );
}
