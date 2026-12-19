"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { DbBrand, DbCategory, DbProduct, DbProductVariant } from "@/lib/db-types";
import { Button } from "@/components/ui/Button";
import { VariantEditor, type VariantDraft } from "@/components/admin/VariantEditor";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProductForm({
  brands,
  categories,
  product,
  variants: initialVariants = [],
}: {
  brands: DbBrand[];
  categories: DbCategory[];
  product?: DbProduct;
  variants?: DbProductVariant[];
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [brandId, setBrandId] = useState(product ? (product.brand_id ?? "") : (brands[0]?.id ?? ""));
  const [categoryId, setCategoryId] = useState(
    product?.category_id ?? categories[0]?.id ?? ""
  );
  const [scale, setScale] = useState(product?.scale ?? "1:64");
  const [description, setDescription] = useState(product?.description ?? "");
  const [storyBlurb, setStoryBlurb] = useState(product?.story_blurb ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compare_at_price?.toString() ?? ""
  );
  const [stockQty, setStockQty] = useState(product?.stock_qty?.toString() ?? "0");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [isLimitedEdition, setIsLimitedEdition] = useState(
    product?.is_limited_edition ?? false
  );
  const [status, setStatus] = useState(product?.status ?? "draft");
  const [variants, setVariants] = useState<VariantDraft[]>(
    initialVariants.map((v) => ({
      id: v.id,
      key: v.id,
      name: v.name,
      swatch: v.swatch ?? "#888888",
      stock_qty: String(v.stock_qty),
      images: v.images,
    }))
  );
  const variantStock = variants.reduce((n, v) => n + (Number(v.stock_qty) || 0), 0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadImage(file: File): Promise<string | null> {
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const path = `${Date.now()}-${slugify(file.name)}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file);
    setUploading(false);
    if (uploadError) {
      setError(uploadError.message);
      return null;
    }
    return supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await uploadImage(file);
    if (url) setImages((prev) => [...prev, url]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name,
      slug: slug || slugify(name),
      brand_id: brandId || null,
      category_id: categoryId || null,
      scale,
      description,
      story_blurb: storyBlurb,
      price: Number(price),
      compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
      stock_qty: variants.length > 0 ? variantStock : Number(stockQty),
      images,
      is_featured: isFeatured,
      is_limited_edition: isLimitedEdition,
      status,
    };

    const names = variants.map((v) => v.name.trim().toLowerCase());
    if (new Set(names).size !== names.length) {
      setSaving(false);
      setError("Each colour needs a different name.");
      return;
    }

    const supabase = createClient();
    const { data: saved, error } = product
      ? await supabase.from("products").update(payload).eq("id", product.id).select("id").single<{ id: string }>()
      : await supabase.from("products").insert(payload).select("id").single<{ id: string }>();

    if (error || !saved) {
      setSaving(false);
      setError(error?.message ?? "Could not save the product.");
      return;
    }

    // Sync colours: remove deleted ones, then save the rest in order.
    const keepIds = variants.map((v) => v.id).filter((id): id is string => Boolean(id));
    const removed = initialVariants.filter((v) => !keepIds.includes(v.id)).map((v) => v.id);
    if (removed.length) {
      const { error: delError } = await supabase.from("product_variants").delete().in("id", removed);
      if (delError) {
        setSaving(false);
        setError(`Product saved, but colours could not be removed: ${delError.message}`);
        return;
      }
    }
    const rows = variants.map((v, i) => ({
      ...(v.id ? { id: v.id } : {}),
      product_id: saved.id,
      name: v.name.trim(),
      swatch: v.swatch,
      stock_qty: Number(v.stock_qty) || 0,
      images: v.images,
      position: i,
    }));
    const existing = rows.filter((r) => "id" in r);
    const fresh = rows.filter((r) => !("id" in r));
    for (const [list, op] of [[existing, "upsert"], [fresh, "insert"]] as const) {
      if (list.length === 0) continue;
      const { error: vError } =
        op === "upsert"
          ? await supabase.from("product_variants").upsert(list)
          : await supabase.from("product_variants").insert(list);
      if (vError) {
        setSaving(false);
        setError(
          vError.message.includes("product_variants")
            ? "Product saved, but colours need the product_variants migration to be run in Supabase first."
            : `Product saved, but colours could not be saved: ${vError.message}`
        );
        return;
      }
    }

    setSaving(false);

    router.push("/admin/products");
    router.refresh();
  }

  const inputClasses =
    "w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none";
  const labelClasses = "mb-1.5 block text-xs uppercase tracking-wide text-muted";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClasses}>Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClasses}
          />
        </div>
        <div>
          <label className={labelClasses}>Slug (auto if blank)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={slugify(name)}
            className={inputClasses}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClasses}>Brand</label>
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className={inputClasses}
          >
            <option value="">No brand</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClasses}>Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputClasses}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClasses}>Scale</label>
          <select
            value={scale}
            onChange={(e) => setScale(e.target.value)}
            className={inputClasses}
          >
            {["1:18", "1:24", "1:43", "1:64"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClasses}>Description</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClasses}
        />
      </div>

      <div>
        <label className={labelClasses}>Story Blurb (the narrative bit)</label>
        <textarea
          rows={2}
          value={storyBlurb}
          onChange={(e) => setStoryBlurb(e.target.value)}
          className={inputClasses}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClasses}>Price (₹)</label>
          <input
            required
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={inputClasses}
          />
        </div>
        <div>
          <label className={labelClasses}>Compare-at Price (₹)</label>
          <input
            type="number"
            min={0}
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
            className={inputClasses}
          />
        </div>
        <div>
          <label className={labelClasses}>Stock Qty{variants.length > 0 ? " (sum of colours)" : ""}</label>
          <input
            required
            type="number"
            min={0}
            value={variants.length > 0 ? String(variantStock) : stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            disabled={variants.length > 0}
            className={`${inputClasses} disabled:opacity-60`}
          />
        </div>
      </div>

      <div>
        <label className={labelClasses}>Images</label>
        <div className="flex flex-wrap gap-3">
          {images.map((url) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={url}
              src={url}
              alt=""
              className="h-20 w-20 border border-border object-cover"
            />
          ))}
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          disabled={uploading}
          className="mt-3 text-sm text-muted"
        />
        {uploading && <p className="mt-1 text-xs text-muted">Uploading…</p>}
      </div>

      <div>
        <label className={labelClasses}>Colours</label>
        <VariantEditor value={variants} onChange={setVariants} onUpload={uploadImage} uploading={uploading} />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-foreground/80">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground/80">
          <input
            type="checkbox"
            checked={isLimitedEdition}
            onChange={(e) => setIsLimitedEdition(e.target.checked)}
          />
          Limited Edition
        </label>
        <div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
            className={inputClasses}
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="sold_out">Sold Out</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <Button type="submit" size="lg" disabled={saving || uploading}>
        {saving ? "Saving…" : product ? "Save Changes" : "Create Product"}
      </Button>
    </form>
  );
}
