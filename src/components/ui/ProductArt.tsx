/**
 * Stand-in artwork for products without real photography yet — a diagonal
 * hatch swatch with a mono shot-brief caption, like a placeholder on a
 * photographer's contact sheet, rather than a bare icon or empty box. Once
 * real photos are uploaded via the admin panel, `images[0]` takes over and
 * this is never shown.
 */
export function ProductArt({
  accentColor = "#7b6142",
  label = "Studio shot pending",
  scale,
  className = "",
}: {
  accentColor?: string;
  label?: string;
  scale?: string;
  className?: string;
}) {
  return (
    <div
      className={`hatch relative flex items-end overflow-hidden p-4 ${className}`}
    >
      {scale && (
        <span
          className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ color: accentColor }}
        >
          {scale}
        </span>
      )}
      <span className="w-full truncate font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {label}
      </span>
    </div>
  );
}
