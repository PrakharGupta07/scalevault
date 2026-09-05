"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import type { DbBrand, DbCategory } from "@/lib/db-types";

const SCALES = ["1:18", "1:24", "1:43", "1:64"];
const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "featured", label: "Featured" },
];

export function ShopFilters({
  brands,
  categories,
}: {
  brands: DbBrand[];
  categories: DbCategory[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  const selectClasses =
    "rounded-full border border-border bg-background px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-foreground focus:border-accent focus:outline-none";

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border pb-6">
      <select
        className={selectClasses}
        value={searchParams.get("brand") ?? ""}
        onChange={(e) => update("brand", e.target.value)}
      >
        <option value="">All Brands</option>
        {brands.map((b) => (
          <option key={b.id} value={b.slug}>
            {b.name}
          </option>
        ))}
      </select>

      <select
        className={selectClasses}
        value={searchParams.get("category") ?? ""}
        onChange={(e) => update("category", e.target.value)}
      >
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        className={selectClasses}
        value={searchParams.get("scale") ?? ""}
        onChange={(e) => update("scale", e.target.value)}
      >
        <option value="">All Scales</option>
        {SCALES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        className={selectClasses}
        value={searchParams.get("availability") ?? ""}
        onChange={(e) => update("availability", e.target.value)}
      >
        <option value="">All Availability</option>
        <option value="in-stock">In Stock</option>
      </select>

      <select
        className={`${selectClasses} ml-auto`}
        value={searchParams.get("sort") ?? "newest"}
        onChange={(e) => update("sort", e.target.value)}
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            Sort: {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}
