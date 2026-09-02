"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { DbBrand, DbCategory, DbProduct } from "@/lib/db-types";
import { Button } from "@/components/ui/Button";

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
}: {
  brands: DbBrand[];
  categories: DbCategory[];
  product?: DbProduct;
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [brandId, setBrandId] = useState(product?.brand_id ?? brands[0]?.id ?? "");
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
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    const supabase = createClient();
    const path = `${Date.now()}-${slugify(file.name)}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file);

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setImages((prev) => [...prev, data.publicUrl]);
    setUploading(false);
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
      stock_qty: Number(stockQty),
      images,
      is_featured: isFeatured,
      is_limited_edition: isLimitedEdition,
      status,
    };

    const supabase = createClient();
    const { error } = product
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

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
          <label className={labelClasses}>Stock Qty</label>
          <input
            required
            type="number"
            min={0}
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            className={inputClasses}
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
