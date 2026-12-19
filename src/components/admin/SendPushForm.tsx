"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function SendPushForm() {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!confirm("Send this alert to every subscriber now?")) return;
    setBusy(true);
    setStatus(null);
    const res = await fetch("/api/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: f.get("title"),
        body: f.get("body"),
        url: (f.get("url") as string) || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    setStatus(res.ok ? `Sent to ${data.sent} of ${data.total} devices.` : data.error ?? "Could not send.");
  }

  const field =
    "mt-1.5 w-full border border-[color:var(--hairline-strong)] bg-[#111] px-3 py-2.5 text-[15px] text-foreground focus:border-accent focus:outline-none";

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <label className="block text-sm text-muted">
        Title
        <input name="title" required maxLength={80} placeholder="Just landed: Mini GT Skyline GT-R" className={field} />
      </label>
      <label className="block text-sm text-muted">
        Message
        <textarea name="body" required maxLength={200} rows={3} placeholder="Six pieces only. Ships tomorrow." className={field} />
      </label>
      <label className="block text-sm text-muted">
        Opens page (optional)
        <input name="url" placeholder="/product/your-model-slug" pattern="/.*" className={field} />
      </label>
      <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send alert"}</Button>
      {status && <p className="text-sm text-accent">{status}</p>}
    </form>
  );
}
