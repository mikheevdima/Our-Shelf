"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

/**
 * Вход и регистрация по email и паролю.
 * Confirm email в Supabase отключён — signUp сразу создаёт сессию, письма не нужны.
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
    const credentials = { email: email.trim(), password };

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword(credentials);
      if (error) {
        setError(friendlyError(error.message));
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      // Подтверждение пароля: сброса в MVP нет, опечатка иначе блокирует аккаунт.
      if (password !== confirmPassword) {
        setError("Пароли не совпадают");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.auth.signUp(credentials);
      if (error) {
        setError(friendlyError(error.message));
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
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={mode === "login" ? "btn-primary" : "btn-secondary"}
        >
          Вход
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          className={mode === "signup" ? "btn-primary" : "btn-secondary"}
        >
          Регистрация
        </button>
      </div>

      <form onSubmit={handleSubmit} className="card flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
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

        {error && <p className="text-sm text-shelf-danger">{error}</p>}
        {notice && <p className="text-sm text-shelf-muted">{notice}</p>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading
            ? "Подождите…"
            : mode === "login"
              ? "Войти"
              : "Зарегистрироваться"}
        </button>
      </form>
    </div>
  );
}

/** Поле пароля с переключателем видимости (вход и регистрация). */
function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-shelf-muted">{label}</span>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          required
          minLength={6}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className="input pr-20"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-xs text-shelf-muted hover:text-shelf-ink"
        >
          {visible ? "Скрыть" : "Показать"}
        </button>
      </div>
    </label>
  );
}

function friendlyError(message: string): string {
  if (message.includes("Invalid login credentials"))
    return "Неверный email или пароль";
  if (message.includes("already registered") || message.includes("already been registered"))
    return "Не удалось создать аккаунт. Попробуйте войти или использовать другой email";
  if (message.includes("at least 6"))
    return "Пароль должен быть не короче 6 символов";
  if (message.includes("rate limit") || message.includes("too many"))
    return "Слишком много попыток — подождите немного";
  return message;
}
