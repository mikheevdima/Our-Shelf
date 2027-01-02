"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { createClient } from "@/lib/supabase/client";
import { PasswordField } from "@/components/auth/PasswordField";
import { friendlySupabaseError } from "@/lib/errors";
import { Icon } from "@/components/ui/Icon";

type Mode = "login" | "signup" | "reset";

const MODE_LABELS: Record<Mode, string> = {
  login: "Вход",
  signup: "Регистрация",
  reset: "Сброс пароля",
};

/**
 * Вход и регистрация по email и паролю; сброс пароля по ссылке из письма.
 * Confirm email в Supabase отключён — signUp сразу создаёт сессию, письма не нужны.
 * Сброс (resetPasswordForEmail) требует доставки письма — нужен SMTP для произвольных адресов.
 */
export function AuthForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setConfirmPassword("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    const supabase = createClient();

    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        setError(friendlySupabaseError(error.message));
      } else {
        // Нейтрально: не раскрываем, зарегистрирован ли адрес.
        setNotice(
          "Если этот адрес зарегистрирован, мы отправили письмо со ссылкой для сброса пароля.",
        );
      }
      setLoading(false);
      return;
    }

    const credentials = { email: email.trim(), password };

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword(credentials);
      if (error) {
        setError(friendlySupabaseError(error.message));
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      // Подтверждение пароля: опечатка иначе блокирует аккаунт.
      if (password !== confirmPassword) {
        setError("Пароли не совпадают");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.auth.signUp(credentials);
      if (error) {
        setError(friendlySupabaseError(error.message));
      } else if (!data.session) {
        // Confirm email в Supabase всё ещё включён: сессии нет, нужно письмо.
        setNotice(
          "Подтвердите email по ссылке из письма. Чтобы вход работал без писем, отключите Confirm email в настройках Supabase (Authentication → Email).",
        );
      } else {
        router.push("/");
        router.refresh();
      }
    }
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-4">
      {mode !== "reset" && (
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-shelf-bg-strong/70 p-1">
          {(["login", "signup"] as const).map((nextMode) => (
            <button
              key={nextMode}
              type="button"
              aria-pressed={mode === nextMode}
              onClick={() => switchMode(nextMode)}
              className={clsx(
                "rounded-xl px-3 py-2.5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-shelf-accent/20",
                mode === nextMode
                  ? "bg-shelf-card text-shelf-ink shadow-soft"
                  : "text-shelf-muted hover:text-shelf-ink",
              )}
            >
              {MODE_LABELS[nextMode]}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card flex flex-col gap-4">
        {mode === "reset" && (
          <div>
            <h2 className="font-display text-xl font-semibold text-shelf-ink">
              Сброс пароля
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-shelf-muted">
              Укажите email — мы отправим ссылку для создания нового пароля.
            </p>
          </div>
        )}

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="field-label">Email</span>
          <div className="relative">
            <Icon
              name="mail"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/60"
            />
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="input pl-11"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </label>

        {mode !== "reset" && (
          <>
            <PasswordField
              label="Пароль"
              value={password}
              onChange={setPassword}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="Минимум 6 символов"
            />
            {mode === "signup" && (
              <PasswordField
                label="Повторите пароль"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                placeholder="Ещё раз"
              />
            )}
          </>
        )}

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-shelf-danger-soft px-3.5 py-3 text-sm leading-relaxed text-shelf-danger"
          >
            <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-2xl bg-shelf-accent-soft px-3.5 py-3 text-sm leading-relaxed text-shelf-accent"
          >
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
            {notice}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary h-12 w-full"
          disabled={loading}
        >
          {loading
            ? "Подождите…"
            : mode === "login"
              ? "Войти"
              : mode === "signup"
                ? "Зарегистрироваться"
                : "Отправить ссылку"}
        </button>

        {mode === "login" && (
          <button
            type="button"
            className="mx-auto text-xs font-semibold text-shelf-accent underline decoration-shelf-accent/30 underline-offset-4 transition hover:text-shelf-accent-hover"
            onClick={() => switchMode("reset")}
          >
            Забыли пароль?
          </button>
        )}
        {mode === "reset" && (
          <button
            type="button"
            className="mx-auto inline-flex items-center gap-1.5 text-xs font-semibold text-shelf-muted transition hover:text-shelf-ink"
            onClick={() => switchMode("login")}
          >
            <Icon name="arrowLeft" className="h-3.5 w-3.5" />
            Вернуться ко входу
          </button>
        )}
      </form>
    </div>
  );
}
