"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { swatchFor } from "@/lib/colours";

export type VariantDraft = {
  id?: string;
  key: string;
  name: string;
  swatch: string;
  stock_qty: string;
  images: string[];
};

export function newVariantDraft(name = ""): VariantDraft {
  return { key: Math.random().toString(36).slice(2), name, swatch: swatchFor(name) ?? "#888888", stock_qty: "1", images: [] };
}

/**
 * Colour options for a product. Each colour has its own stock and,
 * optionally, its own photos (shown when the shopper picks it).
 */
export function VariantEditor({
  value,
  onChange,
  onUpload,
  uploading,
}: {
  value: VariantDraft[];
  onChange: (next: VariantDraft[]) => void;
  onUpload: (file: File) => Promise<string | null>;
  uploading: boolean;
}) {
  const field = "w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none";

  function patch(key: string, change: Partial<VariantDraft>) {
    onChange(value.map((v) => (v.key === key ? { ...v, ...change } : v)));
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div className="space-y-3">
      {value.length === 0 && (
        <p className="text-sm text-muted">No colours. The product sells as a single item using the stock above.</p>
      )}
      {value.map((v, i) => (
        <div key={v.key} className="card-noir space-y-3 p-3">
          <div className="grid grid-cols-[auto_1fr_96px_auto] items-end gap-3">
            <label className="block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-wide text-muted">Swatch</span>
              <input
                type="color"
                value={v.swatch}
                onChange={(e) => patch(v.key, { swatch: e.target.value })}
                className="h-10 w-12 cursor-pointer border border-border bg-transparent"
                aria-label={`Swatch for ${v.name || "colour"}`}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-wide text-muted">Colour name</span>
              <input
                required
                value={v.name}
                placeholder="e.g. Matte Black"
                onChange={(e) => {
                  const name = e.target.value;
                  const guess = swatchFor(name);
                  patch(v.key, { name, ...(guess && v.swatch === "#888888" ? { swatch: guess } : {}) });
                }}
                className={field}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-wide text-muted">Stock</span>
              <input
                required
                type="number"
                min={0}
                value={v.stock_qty}
                onChange={(e) => patch(v.key, { stock_qty: e.target.value })}
                className={field}
              />
            </label>
            <div className="flex gap-1 pb-1">
              <button type="button" onClick={() => move(i, -1)} aria-label="Move up" className="p-2 text-muted hover:text-accent"><ArrowUp size={15} /></button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Move down" className="p-2 text-muted hover:text-accent"><ArrowDown size={15} /></button>
              <button type="button" onClick={() => onChange(value.filter((x) => x.key !== v.key))} aria-label={`Remove ${v.name || "colour"}`} className="p-2 text-muted hover:text-danger"><Trash2 size={15} /></button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {v.images.map((url) => (
              <div key={url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-14 w-14 border border-border object-cover" />
                <button
                  type="button"
                  onClick={() => patch(v.key, { images: v.images.filter((x) => x !== url) })}
                  aria-label="Remove photo"
                  className="absolute -right-1.5 -top-1.5 rounded-full bg-black px-1 text-[10px] text-muted hover:text-danger"
                >
                  ×
                </button>
              </div>
            ))}
            <label className="cursor-pointer border border-dashed border-border px-3 py-2 text-xs text-muted hover:border-accent hover:text-accent">
              {uploading ? "Uploading…" : "+ Photo for this colour"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  const url = await onUpload(file);
                  if (url) patch(v.key, { images: [...v.images, url] });
                }}
              />
            </label>
            <span className="text-[11px] text-muted">Optional. Without photos, the product photos are shown.</span>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, newVariantDraft()])}
        className="inline-flex items-center gap-2 border border-border px-3 py-2 text-xs uppercase tracking-wide text-foreground hover:border-accent hover:text-accent"
      >
        <Plus size={14} /> Add colour
      </button>
    </div>
  );
}
