/**
 * Seasonal theming. The site runs in Noir all year and switches to the
 * Christmas edition automatically between 1 December and 6 January (IST).
 *
 * Control it without a code change:
 * - NEXT_PUBLIC_SEASON=christmas | standard | auto (default auto)
 * - NEXT_PUBLIC_XMAS_CUTOFF="20 December" sets the last order date shown
 *   in the Christmas delivery banner.
 * - Anyone can preview with ?season=christmas or ?season=standard; the
 *   choice is remembered in the browser. ?season=auto clears it.
 */
export type Season = "standard" | "christmas";

export const SEASON_SETTING = (process.env.NEXT_PUBLIC_SEASON ?? "auto").toLowerCase();

export const XMAS_CUTOFF = process.env.NEXT_PUBLIC_XMAS_CUTOFF ?? "20 December";

export function isChristmasWindow(now: Date = new Date()): boolean {
  // Shift to IST so the switch happens at midnight in India.
  const ist = new Date(now.getTime() + (330 + now.getTimezoneOffset()) * 60_000);
  const m = ist.getMonth();
  const d = ist.getDate();
  return m === 11 || (m === 0 && d <= 6);
}

export function defaultSeason(now: Date = new Date()): Season {
  if (SEASON_SETTING === "christmas") return "christmas";
  if (SEASON_SETTING === "standard") return "standard";
  return isChristmasWindow(now) ? "christmas" : "standard";
}

/**
 * Runs before first paint, so a preview choice never flashes. It works out
 * the season in the browser too, so statically built pages switch on the
 * right day without a rebuild.
 */
export function seasonBootScript(): string {
  const setting = JSON.stringify(SEASON_SETTING);
  return `(function(){try{var k="sv-season",u=new URLSearchParams(location.search).get("season");if(u==="auto"){localStorage.removeItem(k)}else if(u==="christmas"||u==="standard"){localStorage.setItem(k,u)}var c=${setting},n=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4),m=n.getMonth(),w=m===11||(m===0&&n.getDate()<=6),d=c==="christmas"?"christmas":c==="standard"?"standard":(w?"christmas":"standard");document.documentElement.setAttribute("data-season",localStorage.getItem(k)||d)}catch(e){}})();`;
}
