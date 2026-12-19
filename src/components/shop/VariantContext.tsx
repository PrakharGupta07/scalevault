"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { DbProductVariant } from "@/lib/db-types";

type VariantState = {
  variants: DbProductVariant[];
  selected: DbProductVariant | null;
  select: (id: string) => void;
};

const Ctx = createContext<VariantState>({ variants: [], selected: null, select: () => {} });

/** Holds the chosen colour for one product page. Defaults to the first in stock. */
export function VariantProvider({ variants, children }: { variants: DbProductVariant[]; children: React.ReactNode }) {
  const initial = variants.find((v) => v.stock_qty > 0) ?? variants[0] ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(initial?.id ?? null);
  const value = useMemo(
    () => ({
      variants,
      selected: variants.find((v) => v.id === selectedId) ?? null,
      select: setSelectedId,
    }),
    [variants, selectedId]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVariant() {
  return useContext(Ctx);
}
