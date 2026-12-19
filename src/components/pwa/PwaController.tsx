"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "sv-install-dismissed";

/**
 * Registers the service worker and offers "install as an app" on phones:
 * a one-tap button where the browser supports it (Android / Chrome), and
 * Share → Add to Home Screen steps on iPhone, where Safari has no prompt.
 */
export function PwaController() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [mode, setMode] = useState<"none" | "android" | "ios">("none");

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    const recentlyDismissed = Date.now() - dismissedAt < 1000 * 60 * 60 * 24 * 14;
    if (standalone || recentlyDismissed || window.innerWidth >= 768) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window);
    const t = isIOS ? window.setTimeout(() => setMode("ios"), 6000) : undefined;

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      if (t) window.clearTimeout(t);
    };
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setMode("none");
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setMode("none");
  }

  if (mode === "none") return null;

  return (
    <div
      role="dialog"
      aria-label="Install ScaleVault"
      className="reveal fixed inset-x-3 z-[55] border border-accent/40 bg-gradient-to-br from-[#1a1a1a] to-[#0c0c0c] p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] md:hidden"
      style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}
    >
      <button type="button" onClick={dismiss} aria-label="Not now" className="absolute right-2 top-2 p-2 text-muted">
        <X size={16} />
      </button>
      <div className="flex gap-3.5 pr-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl border border-border" />
        <div>
          <p className="font-display text-lg leading-tight text-foreground">Keep the vault on your home screen</p>
          {mode === "android" ? (
            <p className="mt-1 text-[12.5px] leading-snug text-muted">Opens full screen, loads faster, and can alert you to new drops.</p>
          ) : (
            <p className="mt-1 text-[12.5px] leading-snug text-muted">
              Tap <Share size={13} className="inline -translate-y-px text-accent" /> Share, then <span className="text-foreground">Add to Home Screen</span>.
            </p>
          )}
        </div>
      </div>
      {mode === "android" && (
        <button type="button" onClick={install} className="bg-gilded mt-3.5 flex min-h-11 w-full items-center justify-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em]">
          <Download size={14} /> Install app
        </button>
      )}
    </div>
  );
}
