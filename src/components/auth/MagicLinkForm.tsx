"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Вход по email: magic link (ТЗ, раздел 5 «Онбординг»). */
export function MagicLinkForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="card text-center">
        <p className="text-sm">
          Письмо со ссылкой для входа отправлено на{" "}
          <span className="font-semibold">{email}</span>. Проверьте почту.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="input"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Отправляем…" : "Войти по ссылке"}
      </button>
      {error && <p className="text-sm text-shelf-danger">{error}</p>}
    </form>
  );
}
