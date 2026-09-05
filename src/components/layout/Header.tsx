"use client";

import Link from "next/link";
import { ShoppingBag, User } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function Header() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-baseline gap-2.5">
          <span className="font-mono text-[13px] uppercase tracking-[0.3em] text-foreground">
            Scalevault
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted sm:inline">
            Est. 2026
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <Link
            href="/shop"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            Shop
          </Link>
          <Link
            href="/#brands"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            Brands
          </Link>
          <Link
            href="/about"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          <Link
            href="/account"
            aria-label="Account"
            className="transition-colors hover:text-foreground"
          >
            <User size={18} strokeWidth={1.5} />
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 transition-colors hover:border-accent hover:text-foreground"
          >
            <ShoppingBag size={15} strokeWidth={1.5} />
            Cart · {itemCount}
          </Link>
        </div>
      </div>
    </header>
  );
}
