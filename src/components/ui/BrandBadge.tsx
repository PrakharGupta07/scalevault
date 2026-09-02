/**
 * Text-wordmark badge used until real (licensed) brand logo images are
 * uploaded via the admin panel. Trademarked brand logos are not bundled
 * with this project. Styled as an underlined wordmark rather than a
 * bordered box, to sit lightly on top of imagery.
 */
export function BrandBadge({
  name,
  accentColor,
  size = "md",
}: {
  name: string;
  accentColor: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "text-[10px] tracking-[0.15em] pb-1",
    md: "text-xs tracking-[0.22em] pb-1.5",
    lg: "text-sm tracking-[0.28em] pb-2",
  };

  return (
    <span
      className={`inline-block border-b-2 font-display uppercase ${sizes[size]}`}
      style={{ borderColor: accentColor, color: accentColor }}
    >
      {name}
    </span>
  );
}
