"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbBrand } from "@/lib/db-types";
import { Button } from "@/components/ui/Button";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const emptyForm = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  accent_color: "#7b6142",
};

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<DbBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase.from("brands").select("*").order("name").returns<DbBrand[]>();
    setBrands(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.from("brands").insert({
      ...form,
      slug: form.slug || slugify(form.name),
    });
    if (error) {
      setError(error.message);
      return;
    }
    setForm(emptyForm);
    setShowForm(false);
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this brand? Products using it will be unassigned.")) return;
    const supabase = createClient();
    await supabase.from("brands").delete().eq("id", id);
    load();
  }

  const inputClasses =
    "w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none";

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {brands.map((brand) => (
          <div
            key={brand.id}
            className="flex items-center justify-between border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-4 w-4 rounded-full border border-border"
                style={{ backgroundColor: brand.accent_color }}
              />
              <div>
                <p className="text-sm text-foreground">{brand.name}</p>
                <p className="text-xs text-muted">{brand.tagline}</p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(brand.id)}
              className="text-xs text-danger hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {showForm ? (
        <form onSubmit={handleAdd} className="space-y-3 border border-border bg-surface p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Brand name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClasses}
            />
            <input
              placeholder="Slug (auto if blank)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className={inputClasses}
            />
          </div>
          <input
            placeholder="Tagline"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className={inputClasses}
          />
          <textarea
            placeholder="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClasses}
          />
          <div className="flex items-center gap-3">
            <label className="text-xs uppercase tracking-wide text-muted">
              Accent Color
            </label>
            <input
              type="color"
              value={form.accent_color}
              onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
              className="h-8 w-14 border border-border bg-background"
            />
          </div>
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit">Save Brand</Button>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button onClick={() => setShowForm(true)}>Add Brand</Button>
      )}
    </div>
  );
}
