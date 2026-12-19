"use client";

import { use, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbBrand, DbCategory, DbProduct, DbProductVariant } from "@/lib/db-types";
import { ProductForm } from "@/components/admin/ProductForm";

type Params = Promise<{ id: string }>;

export default function EditProductPage({ params }: { params: Params }) {
  const { id } = use(params);
  const [brands, setBrands] = useState<DbBrand[]>([]);
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [product, setProduct] = useState<DbProduct | null>(null);
  const [variants, setVariants] = useState<DbProductVariant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [{ data: brandData }, { data: categoryData }, { data: productData }, { data: variantData }] =
        await Promise.all([
          supabase.from("brands").select("*").order("name").returns<DbBrand[]>(),
          supabase.from("categories").select("*").order("name").returns<DbCategory[]>(),
          supabase.from("products").select("*").eq("id", id).single<DbProduct>(),
          supabase.from("product_variants").select("*").eq("product_id", id).order("position").returns<DbProductVariant[]>(),
        ]);
      setVariants(variantData ?? []);
      setBrands(brandData ?? []);
      setCategories(categoryData ?? []);
      setProduct(productData ?? null);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (!product) return <p className="text-sm text-danger">Product not found.</p>;

  return (
    <div>
      <h2 className="mb-6 font-display text-xl uppercase tracking-wide text-foreground">
        Edit Product
      </h2>
      <ProductForm brands={brands} categories={categories} product={product} variants={variants} />
    </div>
  );
}
