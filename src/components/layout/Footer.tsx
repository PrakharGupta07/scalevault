import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3 md:col-span-2">
          <p className="font-display text-lg uppercase tracking-[0.2em] text-foreground">
            Scale<span className="text-accent">Vault</span>
          </p>
          <p className="max-w-sm text-sm text-muted">
            Every miniature has a story worth telling. We source, curate,
            and ship diecast and collectible cars across India.
          </p>
        </div>

        <div className="space-y-3">
          <p className="font-display text-xs uppercase tracking-[0.15em] text-foreground">
            Shop
          </p>
          <ul className="space-y-2 text-sm text-muted">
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
          <p className="font-display text-xs uppercase tracking-[0.15em] text-foreground">
            Policies
          </p>
          <ul className="space-y-2 text-sm text-muted">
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
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted sm:px-6 lg:px-8">
        © {new Date().getFullYear()} ScaleVault. Ships across India only.
      </div>
    </footer>
  );
}
