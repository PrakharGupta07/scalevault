"use client";

import { useVariant } from "./VariantContext";
import { ProductArt } from "@/components/ui/ProductArt";

/** Swipe on phones, stacked on desktop. Shows the chosen colour's photos when it has any. */
export function ProductGallery({
  productImages,
  name,
  scale,
  accentColor,
}: {
  productImages: string[];
  name: string;
  scale: string;
  accentColor?: string;
}) {
  const { selected } = useVariant();
  const imgs = selected && selected.images.length > 0 ? selected.images : productImages;
  const list: (string | null)[] = imgs.length > 0 ? imgs : [null];

  return (
    <div className="min-w-0 md:sticky md:top-28">
      <div key={selected?.id ?? "base"} className="chip-rail snap-x snap-mandatory gap-0 md:flex md:flex-col md:gap-3 md:overflow-visible">
        {list.map((src, i) => (
          <div key={`${src}-${i}`} className="card-noir relative aspect-square w-full shrink-0 snap-center overflow-hidden md:aspect-[4/4.4]">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={`${name}${selected ? ` in ${selected.name}` : ""}, view ${i + 1}`}
                className="reveal h-full w-full object-cover"
                loading={i === 0 ? "eager" : "lazy"}
              />
            ) : (
              <ProductArt accentColor={accentColor} scale={scale} label={selected ? `${selected.name} · photo pending` : undefined} className="h-full w-full" />
            )}
          </div>
        ))}
      </div>
      {list.length > 1 && (
        <p className="mt-3 text-center font-mono text-[9.5px] uppercase tracking-[0.24em] text-muted md:hidden">
          Swipe · {list.length} views
        </p>
      )}
    </div>
  );
}
