import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 flex items-end justify-between border-b border-border pb-6">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
            My Account
          </p>
          <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-foreground">
            Account
          </h1>
        </div>
        <SignOutButton />
      </div>
      <div className="grid gap-10 md:grid-cols-[180px_1fr]">
        <nav className="flex gap-4 md:flex-col md:gap-2">
          <Link
            href="/account"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted hover:text-accent"
          >
            Overview
          </Link>
          <Link
            href="/account/orders"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted hover:text-accent"
          >
            Orders
          </Link>
          <Link
            href="/account/addresses"
            className="font-display text-xs uppercase tracking-[0.15em] text-muted hover:text-accent"
          >
            Addresses
          </Link>
        </nav>
        <div>{children}</div>
      </div>
    </div>
  );
}
