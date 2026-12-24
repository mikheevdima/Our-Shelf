"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PasswordField } from "@/components/auth/PasswordField";

/**
 * Установка нового пароля по recovery-сессии (после клика по ссылке из письма).
 * Сессия должна быть активна; иначе — просьба запросить новую ссылку.
 */
export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(friendlyError(error.message));
    } else {
      router.push("/");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-3">
      <PasswordField
        label="Новый пароль"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        placeholder="Минимум 6 символов"
      />
      <PasswordField
        label="Повторите пароль"
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
        placeholder="Ещё раз"
      />
      {error && <p className="text-sm text-shelf-danger">{error}</p>}
      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Сохраняем…" : "Сохранить пароль"}
      </button>
      <Link href="/login" className="text-xs text-shelf-muted underline">
        ← Ко входу (запросить новую ссылку)
      </Link>
    </form>
  );
}

function friendlyError(message: string): string {
  if (message.includes("session") || message.includes("expired") || message.includes("invalid"))
    return "Ссылка сброса недействительна или истекла. Запросите новую на странице входа.";
  if (message.includes("at least 6"))
    return "Пароль должен быть не короче 6 символов";
  if (message.includes("same password") || message.includes("different from"))
    return "Новый пароль должен отличаться от старого";
  return message;
}
