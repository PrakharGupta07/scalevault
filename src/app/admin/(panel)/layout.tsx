import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/brands", label: "Brands" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/notifications", label: "Drop alerts" },
];

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between border-b border-border pb-6">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
            ScaleVault
          </p>
          <h1 className="mt-1 font-display text-2xl uppercase tracking-wide text-foreground">
            Admin
          </h1>
        </div>
        <SignOutButton />
      </div>
      <div className="grid gap-10 md:grid-cols-[180px_1fr]">
        <nav className="flex gap-4 overflow-x-auto md:flex-col md:gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap font-display text-xs uppercase tracking-[0.15em] text-muted hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
