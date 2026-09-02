"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbCategory } from "@/lib/db-types";
import { Button } from "@/components/ui/Button";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const emptyForm = { name: "", slug: "", description: "" };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("name")
      .returns<DbCategory[]>();
    setCategories(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.from("categories").insert({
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
    if (!confirm("Delete this category? Products using it will be unassigned.")) return;
    const supabase = createClient();
    await supabase.from("categories").delete().eq("id", id);
    load();
  }

  const inputClasses =
    "w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none";

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex items-center justify-between border border-border bg-surface p-4"
          >
            <div>
              <p className="text-sm text-foreground">{category.name}</p>
              <p className="text-xs text-muted">{category.description}</p>
            </div>
            <button
              onClick={() => handleDelete(category.id)}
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
              placeholder="Category name"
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
          <textarea
            placeholder="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClasses}
          />
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit">Save Category</Button>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button onClick={() => setShowForm(true)}>Add Category</Button>
      )}
    </div>
  );
}
