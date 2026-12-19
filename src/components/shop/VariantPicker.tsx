"use client";

import { useVariant } from "./VariantContext";

export function VariantPicker() {
  const { variants, selected, select } = useVariant();
  if (variants.length === 0) return null;

  return (
    <fieldset className="mt-7">
      <legend className="mb-3 font-mono text-[10px] uppercase tracking-[0.26em] text-muted">
        Colour · <span className="text-foreground">{selected?.name ?? "Choose one"}</span>
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {variants.map((v) => {
          const on = v.id === selected?.id;
          const out = v.stock_qty <= 0;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => select(v.id)}
              aria-pressed={on}
              aria-label={`${v.name}${out ? ", sold out" : ""}`}
              title={v.name}
              className={`relative flex min-h-11 items-center gap-2.5 border px-3 py-2 text-[13px] transition-colors ${
                on ? "border-accent text-foreground" : "border-[color:var(--hairline-strong)] text-foreground/75 hover:border-accent/60"
              } ${out ? "opacity-45" : ""}`}
            >
              <span
                className="h-5 w-5 shrink-0 rounded-full border border-white/20"
                style={{ background: v.swatch ?? "linear-gradient(135deg,#444,#999)" }}
              />
              {v.name}
              {out && <span className="absolute inset-x-2 top-1/2 h-px -rotate-6 bg-muted" aria-hidden />}
            </button>
          );
        })}
      </div>
      {selected && selected.stock_qty > 0 && selected.stock_qty <= 3 && (
        <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
          Only {selected.stock_qty} left in {selected.name}
        </p>
      )}
    </fieldset>
  );
}
