/** Best-guess swatch colours for common model-car colour names. */
const NAMED: Record<string, string> = {
  black: "#111111", "matte black": "#1c1c1c", white: "#f4f4f2", pearl: "#efe9df", silver: "#c0c3c7",
  grey: "#7d8187", gray: "#7d8187", "gun metal": "#4a4d52", gunmetal: "#4a4d52", red: "#c1121f",
  maroon: "#6d1a24", wine: "#5a1828", orange: "#ef7d1a", yellow: "#f2c318", gold: "#c9a24b",
  champagne: "#d8c39a", beige: "#d9c7a5", brown: "#6b4a2f", bronze: "#8c6239", green: "#1f6b3a",
  "dark green": "#173f2a", "lime green": "#7cc242", "army green": "#4b5320", olive: "#5d6532",
  blue: "#1f4fa3", "sky blue": "#76b6e6", "light blue": "#8dc3ea", "dark blue": "#14284b", navy: "#14284b",
  purple: "#5d2a8c", violet: "#6a3fa0", pink: "#e98aa8", cyan: "#2bb7c9", teal: "#147a78", mint: "#a8e0c8", "rose gold": "#b76e79", copper: "#b0653a", cream: "#f1e6cc", ivory: "#f3ecd8",
};

export function swatchFor(name: string): string | null {
  const n = name.toLowerCase().trim();
  if (NAMED[n]) return NAMED[n];
  // "Silver - Black" style two-tone names: use the first colour.
  const first = n.split(/\s*[-/&]\s*|\s+and\s+/)[0];
  if (NAMED[first]) return NAMED[first];
  const hit = Object.keys(NAMED).find((k) => n.includes(k));
  return hit ? NAMED[hit] : null;
}
