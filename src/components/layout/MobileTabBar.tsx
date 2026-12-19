"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";
import { useCart } from "@/context/CartContext";

const TABS = [
  { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
  { href: "/shop", label: "Shop", icon: LayoutGrid, match: (p: string) => p.startsWith("/shop") || p.startsWith("/brand") || p.startsWith("/product") },
  { href: "/shop?focus=search", label: "Search", icon: Search, match: () => false },
  { href: "/cart", label: "Bag", icon: ShoppingBag, match: (p: string) => p.startsWith("/cart") || p.startsWith("/checkout") },
  { href: "/account", label: "Account", icon: User, match: (p: string) => p.startsWith("/account") || p === "/login" },
];

/** Thumb-reach navigation for phones. Hidden from md up and in the admin. */
export function MobileTabBar() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-[#0a0a0a]/90 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="rule-gold" />
      <ul className="grid h-16 grid-cols-5">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-1 ${active ? "text-accent" : "text-muted"}`}
              >
                <span className="relative">
                  <Icon size={20} strokeWidth={1.4} />
                  {label === "Bag" && itemCount > 0 && (
                    <span className="bg-gilded absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] font-semibold">
                      {itemCount}
                    </span>
                  )}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em]">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
