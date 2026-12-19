import Link from "next/link";
import { PushOptIn } from "@/components/pwa/PushOptIn";

export function Footer() {
  return (
    <footer className="relative border-t border-border bg-gradient-to-b from-[#0d0d0d] to-[#060606]">
      <div className="rule-gold" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 grid-cols-2 md:grid-cols-4 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <p className="text-gilded font-display text-xl uppercase tracking-[0.4em]">Scalevault</p>
          <p className="mt-4 max-w-[22ch] font-display text-2xl italic leading-[1.1] text-foreground">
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

        <div className="col-span-2 md:col-span-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            One email a month
          </p>
          <form action="/contact" className="mt-3.5 flex items-center gap-3 border-b border-accent/40 py-2.5">
            <input
              type="email"
              name="email"
              required
              placeholder="you@email.com"
              aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
            />
            <button type="submit" className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              Join
            </button>
          </form>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            New arrivals, restocks, and the odd story worth telling.
          </p>
          <PushOptIn className="mt-5" />
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 text-center font-mono text-[10px] uppercase tracking-[0.15em] text-muted sm:px-6 lg:px-8">
        © {new Date().getFullYear()} ScaleVault. Ships across India only.
      </div>
    </footer>
  );
}
