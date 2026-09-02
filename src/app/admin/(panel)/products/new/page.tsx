"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbBrand, DbCategory } from "@/lib/db-types";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  const [brands, setBrands] = useState<DbBrand[]>([]);
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [{ data: brandData }, { data: categoryData }] = await Promise.all([
        supabase.from("brands").select("*").order("name").returns<DbBrand[]>(),
        supabase.from("categories").select("*").order("name").returns<DbCategory[]>(),
      ]);
      setBrands(brandData ?? []);
      setCategories(categoryData ?? []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div>
      <h2 className="mb-6 font-display text-xl uppercase tracking-wide text-foreground">
        Add Product
      </h2>
      <ProductForm brands={brands} categories={categories} />
    </div>
  );
}
