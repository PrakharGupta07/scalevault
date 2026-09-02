import { createClient } from "@/lib/supabase/server";
import type { DbBrand, DbCategory, DbProduct } from "@/lib/db-types";

export async function getBrands() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("brands")
    .select("*")
    .order("name")
    .returns<DbBrand[]>();
  return data ?? [];
}

export async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("name")
    .returns<DbCategory[]>();
  return data ?? [];
}

export async function getBrandBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("brands")
    .select("*")
    .eq("slug", slug)
    .maybeSingle<DbBrand>();
  return data;
}

export type ProductFilters = {
  brandSlug?: string;
  categorySlug?: string;
  scale?: string;
  inStockOnly?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "featured";
};

export async function getProducts(filters: ProductFilters = {}) {
  const supabase = await createClient();
  let query = supabase.from("products").select("*").eq("status", "active");

  if (filters.brandSlug) {
    const brand = await getBrandBySlug(filters.brandSlug);
    if (brand) query = query.eq("brand_id", brand.id);
    else return [];
  }
  if (filters.categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", filters.categorySlug)
      .maybeSingle<{ id: string }>();
    if (category) query = query.eq("category_id", category.id);
    else return [];
  }
  if (filters.scale) {
    query = query.eq("scale", filters.scale);
  }
  if (filters.inStockOnly) {
    query = query.gt("stock_qty", 0);
  }

  switch (filters.sort) {
    case "price-asc":
      query = query.order("price", { ascending: true });
      break;
    case "price-desc":
      query = query.order("price", { ascending: false });
      break;
    case "featured":
      query = query.order("is_featured", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data } = await query.returns<DbProduct[]>();
  return data ?? [];
}

export async function getFeaturedProducts(limit = 4) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("status", "active")
    .eq("is_featured", true)
    .limit(limit)
    .returns<DbProduct[]>();
  return data ?? [];
}

export async function getNewArrivals(limit = 8) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<DbProduct[]>();
  return data ?? [];
}

export async function getProductBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle<DbProduct>();
  return data;
}

export async function getRelatedProducts(product: DbProduct, limit = 4) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("status", "active")
    .neq("id", product.id)
    .or(`brand_id.eq.${product.brand_id},category_id.eq.${product.category_id}`)
    .limit(limit)
    .returns<DbProduct[]>();
  return data ?? [];
}

export async function getBrandsByIds(ids: string[]) {
  if (ids.length === 0) return new Map<string, DbBrand>();
  const supabase = await createClient();
  const { data } = await supabase
    .from("brands")
    .select("*")
    .in("id", ids)
    .returns<DbBrand[]>();
  return new Map((data ?? []).map((b) => [b.id, b]));
}
