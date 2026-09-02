"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { authInputClasses } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      setError(error.message);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center px-4">
      <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
        ScaleVault
      </p>
      <h1 className="mt-1 font-display text-2xl uppercase tracking-wide text-foreground">
        Admin Login
      </h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4 border border-border bg-surface p-6">
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={authInputClasses}
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={authInputClasses}
        />
        {error && <p className="text-xs text-danger">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Logging In…" : "Log In"}
        </Button>
      </form>
      <p className="mt-4 text-center text-[11px] text-muted">
        First time? Sign up as a regular customer, then promote your account
        to admin via the Supabase dashboard — see DEPLOYMENT.md.
      </p>
    </div>
  );
}
