/**
 * Pure-CSS snowfall. Flake positions come from a fixed seed so server and
 * client render the same markup. Only shown in the Christmas season
 * (wrap in .only-xmas) and hidden for reduced-motion users in CSS.
 */
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function Snowfall({ count = 48 }: { count?: number }) {
  const flakes = Array.from({ length: count }, (_, i) => {
    const size = 2 + seeded(i + 1) * 4;
    return {
      left: `${(seeded(i + 11) * 100).toFixed(2)}%`,
      size: `${size.toFixed(1)}px`,
      duration: `${(9 + seeded(i + 23) * 12).toFixed(1)}s`,
      delay: `-${(seeded(i + 37) * 20).toFixed(1)}s`,
      drift: `${Math.round(-40 + seeded(i + 53) * 80)}px`,
      opacity: (0.35 + seeded(i + 71) * 0.6).toFixed(2),
    };
  });
  return (
    <div className="snowfall only-xmas block" aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: f.duration,
              animationDelay: f.delay,
              "--drift": f.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function FairyLights({ count = 28 }: { count?: number }) {
  return (
    <div className="fairy-lights only-xmas flex" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(seeded(i + 5) * 2.4).toFixed(2)}s` }} />
      ))}
    </div>
  );
}
