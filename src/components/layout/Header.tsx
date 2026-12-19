"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { FairyLights } from "@/components/season/Snowfall";
import { XMAS_CUTOFF } from "@/lib/season";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/types";

const NAV = [
  { href: "/shop?sort=newest", label: "New arrivals" },
  { href: "/shop", label: "Shop all" },
  { href: "/#brands", label: "Brands" },
  { href: "/#scales", label: "Scales" },
  { href: "/about", label: "Our story" },
];

const MOBILE_EXTRA = [
  { href: "/shop?scale=1%3A64", label: "1:64 collector scale" },
  { href: "/shop?scale=1%3A43", label: "1:43 display scale" },
  { href: "/shop?scale=1%3A18", label: "1:18 showpieces" },
  { href: "/shop?availability=in-stock", label: "In stock now" },
  { href: "/account/orders", label: "Track an order" },
  { href: "/contact", label: "Contact us" },
];

export function Header() {
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  // Close menus on navigation (adjusting state during render, per React docs).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setSearchOpen(false);
  }
  // Lock page scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
    setSearchOpen(false);
    setOpen(false);
  }

  return (
    <>
      {/* Announcement bar: Christmas cut-off in season, free shipping otherwise */}
      <div className="relative z-50 bg-gradient-to-r from-[#0a0a0a] via-[#1a1408] to-[#0a0a0a] text-center">
        <p className="only-std px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
          Free shipping across India over ₹{FREE_SHIPPING_THRESHOLD}
        </p>
        <p className="only-xmas block bg-gradient-to-r from-[#5c0f18] via-[#b3202e] to-[#5c0f18] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#fbeed0]">
          Order by {XMAS_CUTOFF} for Christmas delivery · Gift wrap on every order
        </p>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-[#0a0a0a]/80 backdrop-blur-xl">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
          {/* Left: menu button on mobile, nav on desktop */}
          <div className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="-ml-2 p-2 text-foreground lg:hidden"
            >
              <Menu size={22} strokeWidth={1.4} />
            </button>
            <nav className="hidden items-center gap-7 lg:flex">
              {NAV.slice(0, 4).map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-muted transition-colors hover:text-accent"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link href="/" className="text-center" aria-label="ScaleVault home">
            <span className="text-gilded font-display text-[19px] uppercase tracking-[0.42em] sm:text-[22px]">
              Scalevault
            </span>
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="p-2 text-muted transition-colors hover:text-accent"
            >
              <Search size={19} strokeWidth={1.4} />
            </button>
            <Link
              href="/account"
              aria-label="Account"
              className="hidden p-2 text-muted transition-colors hover:text-accent md:inline-flex"
            >
              <User size={19} strokeWidth={1.4} />
            </Link>
            <Link
              href="/cart"
              aria-label={`Bag, ${itemCount} items`}
              className="hidden items-center gap-2 border border-accent/40 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-accent transition-colors hover:border-accent md:inline-flex"
            >
              <ShoppingBag size={14} strokeWidth={1.5} />
              Bag · {itemCount}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <form onSubmit={submitSearch} className="border-t border-border px-4 py-3 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-3xl items-center gap-3 border-b border-accent/50 pb-2">
              <Search size={16} className="text-accent" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search models, brands, eras…"
                className="flex-1 bg-transparent py-1.5 text-[15px] text-foreground placeholder:text-muted focus:outline-none"
                enterKeyHint="search"
              />
              <button type="submit" className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                Search
              </button>
            </div>
          </form>
        )}

        <FairyLights />
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          role="dialog"
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-y-auto border-r border-border bg-gradient-to-b from-[#141414] to-[#0a0a0a] px-6 pb-10 pt-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-gilded font-display text-lg uppercase tracking-[0.4em]">Scalevault</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="-mr-2 p-2 text-muted">
              <X size={22} strokeWidth={1.4} />
            </button>
          </div>

          <form onSubmit={submitSearch} className="mt-8 flex items-center gap-3 border-b border-border pb-3">
            <Search size={16} className="text-accent" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the vault"
              className="flex-1 bg-transparent text-[15px] text-foreground placeholder:text-muted focus:outline-none"
              enterKeyHint="search"
            />
          </form>

          <nav className="mt-8 flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="border-b border-border py-4 font-display text-[28px] leading-none text-foreground active:text-accent"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/shop?sort=featured"
            className="only-xmas block mt-6 border border-festive/60 bg-gradient-to-r from-[#3a0a10] to-[#1a0b0d] px-4 py-4"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">The Winter Edit</span>
            <span className="mt-1 block font-display text-xl text-foreground">Shop the gift guide →</span>
          </Link>
          <div className="mt-8 grid gap-3">
            {MOBILE_EXTRA.map((item) => (
              <Link key={item.label} href={item.href} className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted active:text-accent">
                {item.label}
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
