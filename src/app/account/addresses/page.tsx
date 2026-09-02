"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DbCustomerAddress } from "@/lib/db-types";
import { INDIAN_STATES, type IndianState } from "@/lib/types";
import { Button } from "@/components/ui/Button";

const emptyForm = {
  label: "Home",
  full_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: INDIAN_STATES[0],
  pincode: "",
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<DbCustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function loadAddresses() {
    const supabase = createClient();
    const { data } = await supabase
      .from("customer_addresses")
      .select("*")
      .order("is_default", { ascending: false })
      .returns<DbCustomerAddress[]>();
    setAddresses(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(form.pincode)) {
      setError("Pincode must be exactly 6 digits.");
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("customer_addresses").insert({
      ...form,
      customer_id: user.id,
      is_default: addresses.length === 0,
    });

    if (error) {
      setError(error.message);
      return;
    }

    setForm(emptyForm);
    setShowForm(false);
    loadAddresses();
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    await supabase.from("customer_addresses").delete().eq("id", id);
    loadAddresses();
  }

  const inputClasses =
    "w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none";

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <div className="space-y-4">
      {addresses.map((addr) => (
        <div
          key={addr.id}
          className="flex items-start justify-between gap-3 border border-border bg-surface p-5"
        >
          <div className="text-sm text-foreground/80">
            <p className="font-display text-xs uppercase tracking-wide text-accent">
              {addr.label} {addr.is_default && "· Default"}
            </p>
            <p className="mt-1">{addr.full_name}</p>
            <p>
              {addr.address_line1}
              {addr.address_line2 ? `, ${addr.address_line2}` : ""}
            </p>
            <p>
              {addr.city}, {addr.state} {addr.pincode}
            </p>
            <p>India · {addr.phone}</p>
          </div>
          <button
            onClick={() => handleDelete(addr.id)}
            className="text-xs text-muted hover:text-danger"
          >
            Remove
          </button>
        </div>
      ))}

      {showForm ? (
        <form
          onSubmit={handleAdd}
          className="space-y-3 border border-border bg-surface p-5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Full name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className={inputClasses}
            />
            <input
              required
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClasses}
            />
          </div>
          <input
            required
            placeholder="Address line 1"
            value={form.address_line1}
            onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
            className={inputClasses}
          />
          <input
            placeholder="Address line 2 (optional)"
            value={form.address_line2}
            onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
            className={inputClasses}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={inputClasses}
            />
            <select
              value={form.state}
              onChange={(e) =>
                setForm({ ...form, state: e.target.value as IndianState })
              }
              className={inputClasses}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Pincode"
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              className={inputClasses}
            />
          </div>
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit">Save Address</Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button onClick={() => setShowForm(true)}>Add New Address</Button>
      )}
    </div>
  );
}
