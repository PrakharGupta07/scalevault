"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { DbBrand, DbCategory } from "@/lib/db-types";
import { PRICE_BANDS } from "@/lib/price-bands";

const SCALES = ["1:64", "1:43", "1:24", "1:18"];
const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];
const FILTER_KEYS = ["brand", "category", "scale", "availability", "price", "edition", "q"];

export function ShopFilters({
  brands,
  categories,
  resultCount,
}: {
  brands: DbBrand[];
  categories: DbCategory[];
  resultCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const searchRef = useRef<HTMLInputElement>(null);

  const get = (k: string) => searchParams.get(k) ?? "";
  const activeCount = FILTER_KEYS.filter((k) => k !== "q" && searchParams.get(k)).length;

  useEffect(() => {
    if (searchParams.get("focus") === "search") searchRef.current?.focus();
  }, [searchParams]);
  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  function push(params: URLSearchParams) {
    params.delete("focus");
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }
  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    push(params);
  }
  function toggle(key: string, value: string) {
    update(key, get(key) === value ? "" : value);
  }
  function clearAll() {
    const params = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((k) => params.delete(k));
    setQ("");
    push(params);
  }
  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    update("q", q.trim());
    searchRef.current?.blur();
  }

  const select =
    "min-h-11 border border-[color:var(--hairline-strong)] bg-[#111] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground focus:border-accent focus:outline-none";
  const chip = (on: boolean) =>
    `min-h-10 border px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] transition-colors ${
      on ? "bg-gilded border-transparent" : "border-[color:var(--hairline-strong)] text-foreground/85"
    }`;

  return (
    <div className={pending ? "opacity-80 transition-opacity" : "transition-opacity"}>
      {/* Search (all sizes) */}
      <form onSubmit={submitSearch} className="flex items-center gap-3 border-b border-accent/40 pb-2.5">
        <Search size={17} className="shrink-0 text-accent" />
        <input
          ref={searchRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search models, marques, eras…"
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-foreground placeholder:text-muted focus:outline-none"
          aria-label="Search the collection"
        />
        {get("q") && (
          <button type="button" onClick={() => { setQ(""); update("q", ""); }} aria-label="Clear search" className="p-1 text-muted">
            <X size={16} />
          </button>
        )}
      </form>

      {/* Mobile: sticky action bar + scale chips */}
      <div className="sticky top-16 z-30 -mx-4 mt-4 border-b border-border bg-[#0a0a0a]/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex min-h-10 items-center gap-2 border border-accent/50 px-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-accent"
          >
            <SlidersHorizontal size={14} /> Filter &amp; sort{activeCount > 0 && ` · ${activeCount}`}
          </button>
          <div className="chip-rail flex-1">
            {SCALES.map((s) => (
              <button key={s} type="button" onClick={() => toggle("scale", s)} className={chip(get("scale") === s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop: inline selects */}
      <div className="mt-6 hidden flex-wrap items-center gap-3 md:flex">
        <select className={select} value={get("brand")} onChange={(e) => update("brand", e.target.value)} aria-label="Brand">
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>{b.name}</option>
          ))}
        </select>
        <select className={select} value={get("category")} onChange={(e) => update("category", e.target.value)} aria-label="Collection">
          <option value="">All collections</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select className={select} value={get("price")} onChange={(e) => update("price", e.target.value)} aria-label="Price">
          <option value="">Any price</option>
          {PRICE_BANDS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        <div className="flex gap-2">
          {SCALES.map((s) => (
            <button key={s} type="button" onClick={() => toggle("scale", s)} className={chip(get("scale") === s)}>
              {s}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => toggle("availability", "in-stock")} className={chip(get("availability") === "in-stock")}>
          In stock
        </button>
        <select className={`${select} ml-auto`} value={get("sort") || "newest"} onChange={(e) => update("sort", e.target.value)} aria-label="Sort">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>Sort: {s.label}</option>
          ))}
        </select>
      </div>

      {/* Mobile bottom sheet */}
      <div className={`fixed inset-0 z-[70] md:hidden ${sheetOpen ? "" : "pointer-events-none"}`} aria-hidden={!sheetOpen}>
        <div
          onClick={() => setSheetOpen(false)}
          className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${sheetOpen ? "opacity-100" : "opacity-0"}`}
        />
        <div
          role="dialog"
          aria-label="Filter and sort"
          className={`absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col border-t border-accent/40 bg-gradient-to-b from-[#171717] to-[#0c0c0c] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${sheetOpen ? "translate-y-0" : "translate-y-full"}`}
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[color:var(--hairline-strong)]" />
          <div className="flex items-center justify-between px-5 pb-3 pt-4">
            <p className="font-display text-2xl text-foreground">Filter &amp; sort</p>
            <button type="button" onClick={() => setSheetOpen(false)} aria-label="Close" className="-mr-2 p-2 text-muted">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 space-y-7 overflow-y-auto px-5 pb-6">
            <SheetGroup title="Sort by">
              {SORTS.map((s) => (
                <button key={s.value} type="button" onClick={() => update("sort", s.value)} className={chip((get("sort") || "newest") === s.value)}>
                  {s.label}
                </button>
              ))}
            </SheetGroup>
            <SheetGroup title="Scale">
              {SCALES.map((s) => (
                <button key={s} type="button" onClick={() => toggle("scale", s)} className={chip(get("scale") === s)}>{s}</button>
              ))}
            </SheetGroup>
            <SheetGroup title="Price">
              {PRICE_BANDS.map((p) => (
                <button key={p.value} type="button" onClick={() => toggle("price", p.value)} className={chip(get("price") === p.value)}>{p.label}</button>
              ))}
            </SheetGroup>
            <SheetGroup title="Availability">
              <button type="button" onClick={() => toggle("availability", "in-stock")} className={chip(get("availability") === "in-stock")}>In stock</button>
              <button type="button" onClick={() => toggle("edition", "limited")} className={chip(get("edition") === "limited")}>Limited edition</button>
            </SheetGroup>
            {categories.length > 0 && (
              <SheetGroup title="Collection">
                {categories.map((c) => (
                  <button key={c.id} type="button" onClick={() => toggle("category", c.slug)} className={chip(get("category") === c.slug)}>{c.name}</button>
                ))}
              </SheetGroup>
            )}
            {brands.length > 0 && (
              <SheetGroup title="Brand">
                {brands.map((b) => (
                  <button key={b.id} type="button" onClick={() => toggle("brand", b.slug)} className={chip(get("brand") === b.slug)}>{b.name}</button>
                ))}
              </SheetGroup>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-border px-5 py-4">
            <button type="button" onClick={clearAll} className="min-h-12 border border-[color:var(--hairline-strong)] font-mono text-[11px] uppercase tracking-[0.2em] text-foreground">
              Clear all
            </button>
            <button type="button" onClick={() => setSheetOpen(false)} className="bg-gilded min-h-12 font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">
              Show {resultCount} {resultCount === 1 ? "model" : "models"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SheetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-accent">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
