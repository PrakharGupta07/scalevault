"use client";

import Link from "next/link";
import { ShoppingBag, User } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function Header() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-display text-xl uppercase tracking-[0.2em] text-foreground"
        >
          Scale<span className="text-accent">Vault</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/shop"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
          >
            Shop
          </Link>
          <Link
            href="/#brands"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
          >
            Brands
          </Link>
          <Link
            href="/about"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
          >
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/account"
            aria-label="Account"
            className="text-muted transition-colors hover:text-accent"
          >
            <User size={20} strokeWidth={1.5} />
          </Link>
          <Link
            href="/cart"
            aria-label="Cart"
            className="relative text-muted transition-colors hover:text-accent"
          >
            <ShoppingBag size={20} strokeWidth={1.5} />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
