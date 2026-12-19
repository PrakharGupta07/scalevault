import { createClient } from "@/lib/supabase/server";
import type { DbBrand, DbCategory, DbProduct, DbProductVariant } from "@/lib/db-types";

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
  limitedOnly?: boolean;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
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
  if (filters.limitedOnly) {
    query = query.eq("is_limited_edition", true);
  }
  if (filters.minPrice !== undefined && Number.isFinite(filters.minPrice)) {
    query = query.gte("price", filters.minPrice);
  }
  if (filters.maxPrice !== undefined && Number.isFinite(filters.maxPrice)) {
    query = query.lte("price", filters.maxPrice);
  }
  if (filters.q) {
    // Strip characters that have meaning inside a PostgREST or() filter.
    const term = filters.q.replace(/[%,()*\\]/g, " ").trim().slice(0, 60);
    if (term) {
      query = query.or(
        `name.ilike.%${term}%,story_blurb.ilike.%${term}%,description.ilike.%${term}%`
      );
    }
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

/** Live product counts per scale, for the "Choose your proportion" band. */
export async function getScaleCounts() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("scale")
    .eq("status", "active")
    .returns<{ scale: string }[]>();
  const counts = new Map<string, number>();
  (data ?? []).forEach((r) => counts.set(r.scale, (counts.get(r.scale) ?? 0) + 1));
  return counts;
}

/** Options (colours) for one product, in display order. Empty if none or table missing. */
export async function getVariants(productId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", productId)
    .order("position")
    .returns<DbProductVariant[]>();
  return data ?? [];
}

/** Options for many products at once, grouped by product id (for listing swatches). */
export async function getVariantsForProducts(productIds: string[]) {
  const map = new Map<string, DbProductVariant[]>();
  if (productIds.length === 0) return map;
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_variants")
    .select("*")
    .in("product_id", productIds)
    .order("position")
    .returns<DbProductVariant[]>();
  (data ?? []).forEach((v) => map.set(v.product_id, [...(map.get(v.product_id) ?? []), v]));
  return map;
}
