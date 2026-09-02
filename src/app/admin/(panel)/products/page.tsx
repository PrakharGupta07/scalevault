"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { DbBrand, DbProduct } from "@/lib/db-types";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [brands, setBrands] = useState<Map<string, DbBrand>>(new Map());
  const [loading, setLoading] = useState(true);

  async function load() {
    const supabase = createClient();
    const [{ data: productData }, { data: brandData }] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }).returns<DbProduct[]>(),
      supabase.from("brands").select("*").returns<DbBrand[]>(),
    ]);
    setProducts(productData ?? []);
    setBrands(new Map((brandData ?? []).map((b) => [b.id, b])));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this product? This can't be undone.")) return;
    const supabase = createClient();
    await supabase.from("products").delete().eq("id", id);
    load();
  }

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="font-display text-xs uppercase tracking-[0.15em] text-muted">
          {products.length} products
        </p>
        <Link href="/admin/products/new">
          <Button>Add Product</Button>
        </Link>
      </div>

      <div className="overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-3">{p.name}</td>
                <td className="px-4 py-3 text-muted">
                  {p.brand_id ? brands.get(p.brand_id)?.name : "—"}
                </td>
                <td className="px-4 py-3">{formatINR(p.price)}</td>
                <td className="px-4 py-3">{p.stock_qty}</td>
                <td className="px-4 py-3 capitalize text-muted">{p.status}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    className="text-accent hover:underline"
                  >
                    Edit
                  </Link>{" "}
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="ml-3 text-danger hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
