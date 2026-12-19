"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

type State = "hidden" | "ios-install" | "off" | "on" | "blocked" | "busy";

/**
 * "Drop alerts" opt-in. Renders nothing until push keys are configured
 * (NEXT_PUBLIC_VAPID_PUBLIC_KEY). On iPhone, web push only works once the
 * site is added to the home screen (iOS 16.4+), so it says that instead.
 */
export function PushOptIn({ className = "" }: { className?: string }) {
  const [state, setState] = useState<State>("hidden");

  useEffect(() => {
    if (!VAPID || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    void (async () => {
    await Promise.resolve();
    if (cancelled) return;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if (!("PushManager" in window)) {
      if (isIOS && !standalone) setState("ios-install");
      return;
    }
    if (Notification.permission === "denied") {
      setState("blocked");
      return;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (!cancelled) setState(sub ? "on" : "off");
    } catch {
      if (!cancelled) setState("off");
    }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function enable() {
    if (!VAPID) return;
    setState("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "blocked" : "off");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID) }));
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      setState(res.ok ? "on" : "off");
    } catch {
      setState("off");
    }
  }

  async function disable() {
    setState("busy");
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch("/api/push/subscribe", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      }).catch(() => {});
      await sub.unsubscribe();
    }
    setState("off");
  }

  if (state === "hidden") return null;

  const base = `inline-flex min-h-11 items-center gap-2 border px-4 font-mono text-[10.5px] uppercase tracking-[0.2em] ${className}`;

  if (state === "ios-install")
    return <p className={`text-[12.5px] leading-snug text-muted ${className}`}>Add ScaleVault to your Home Screen to get drop alerts on iPhone.</p>;
  if (state === "blocked")
    return <p className={`text-[12.5px] leading-snug text-muted ${className}`}>Notifications are blocked for this site in your browser settings.</p>;
  if (state === "on")
    return (
      <button type="button" onClick={disable} className={`${base} border-accent/50 text-accent`}>
        <BellRing size={14} /> Drop alerts on · turn off
      </button>
    );
  return (
    <button type="button" onClick={enable} disabled={state === "busy"} className={`${base} border-[color:var(--hairline-strong)] text-foreground disabled:opacity-50`}>
      <Bell size={14} className="text-accent" /> Get drop alerts
    </button>
  );
}
