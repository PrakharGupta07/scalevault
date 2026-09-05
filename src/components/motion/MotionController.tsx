"use client";

import { useEffect } from "react";

/**
 * Drives the site-wide scroll-reveal system: marks <html> as motion-ready
 * (see [data-reveal] rules in globals.css, scoped so content stays visible
 * without JS), then observes every [data-reveal] element and flips it to
 * .is-in once it scrolls into view. A single observer for the whole page
 * beats one per revealed element.
 */
export function MotionController() {
  useEffect(() => {
    document.documentElement.classList.add("motion-ready");

    const pending = () =>
      Array.from(document.querySelectorAll("[data-reveal]:not(.is-in)"));

    const revealAll = () => pending().forEach((el) => el.classList.add("is-in"));

    if (typeof IntersectionObserver === "undefined") {
      revealAll();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );

    const observeAll = () => pending().forEach((el) => io.observe(el));
    observeAll();

    // New [data-reveal] nodes appear as client-navigated pages mount.
    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });

    // Hard fallback: if something never intersects (e.g. a very short
    // page), don't leave it invisible forever.
    const fallback = window.setTimeout(revealAll, 1800);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return null;
}
