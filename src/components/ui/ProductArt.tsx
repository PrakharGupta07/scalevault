import { Car } from "lucide-react";

/**
 * Stand-in artwork for products without real photography yet — styled like
 * a technical spec sheet (blueprint grid + scale marks) rather than a bare
 * icon, so it reads as an intentional design choice, not an empty state.
 * Once real photos are uploaded via the admin panel, `images[0]` takes
 * over and this is never shown.
 */
export function ProductArt({
  accentColor = "#e2622c",
  className = "",
}: {
  accentColor?: string;
  className?: string;
}) {
  return (
    <div
      className={`grain relative flex items-center justify-center overflow-hidden bg-surface ${className}`}
    >
      <div className="blueprint-grid absolute inset-0 opacity-70" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 40%, ${accentColor}2e, transparent 62%)`,
        }}
      />
      <div
        className="absolute inset-6 border opacity-0 sm:opacity-100"
        style={{ borderColor: `${accentColor}22` }}
      />
      <Car
        className="relative h-[38%] w-[38%] drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)]"
        strokeWidth={1}
        style={{ color: accentColor }}
      />
      <span
        className="absolute bottom-3 right-3 font-display text-[9px] uppercase tracking-[0.3em] opacity-50"
        style={{ color: accentColor }}
      >
        Scale Model
      </span>
    </div>
  );
}
