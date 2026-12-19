"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartLine } from "@/lib/types";
import { calculateShipping, cartLineKey } from "@/lib/types";

const STORAGE_KEY = "scalevault_cart_v2";

type CartContextValue = {
  lines: CartLine[];
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  addItem: (item: Omit<CartLine, "qty">, qty?: number) => void;
  /** key = cartLineKey(line) */
  removeItem: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const addItem = useCallback((item: Omit<CartLine, "qty">, qty = 1) => {
    const key = cartLineKey(item);
    setLines((prev) => {
      const existing = prev.find((l) => cartLineKey(l) === key);
      if (existing) {
        return prev.map((l) =>
          cartLineKey(l) === key ? { ...l, qty: Math.min(l.qty + qty, l.stockQty) } : l
        );
      }
      return [...prev, { ...item, qty }];
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => cartLineKey(l) !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => {
      if (qty <= 0) return prev.filter((l) => cartLineKey(l) !== key);
      return prev.map((l) => (cartLineKey(l) === key ? { ...l, qty } : l));
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const { subtotal, itemCount } = useMemo(() => {
    let subtotal = 0;
    let itemCount = 0;
    for (const line of lines) {
      subtotal += line.price * line.qty;
      itemCount += line.qty;
    }
    return { subtotal, itemCount };
  }, [lines]);

  const shippingFee = useMemo(
    () => (subtotal > 0 ? calculateShipping(subtotal) : 0),
    [subtotal]
  );

  const value: CartContextValue = {
    lines,
    hydrated,
    itemCount,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    addItem,
    removeItem,
    setQty,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
