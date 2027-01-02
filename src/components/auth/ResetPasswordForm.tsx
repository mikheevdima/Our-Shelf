"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PasswordField } from "@/components/auth/PasswordField";
import { friendlySupabaseError } from "@/lib/errors";
import { Icon } from "@/components/ui/Icon";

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
      setError(friendlySupabaseError(error.message));
    } else {
      router.push("/");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-4">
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
      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-shelf-danger-soft px-3.5 py-3 text-sm leading-relaxed text-shelf-danger"
        >
          <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      <button
        type="submit"
        className="btn-primary h-12 w-full"
        disabled={loading}
      >
        {loading ? "Сохраняем…" : "Сохранить пароль"}
      </button>
      <Link
        href="/login"
        className="mx-auto inline-flex items-center gap-1.5 text-xs font-semibold text-shelf-muted transition hover:text-shelf-ink"
      >
        <Icon name="arrowLeft" className="h-3.5 w-3.5" />
        Ко входу (запросить новую ссылку)
      </Link>
    </form>
  );
}
