"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

/** Поле пароля с переключателем видимости (вход, регистрация, сброс). */
export function PasswordField({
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
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="field-label">{label}</span>
      <div className="relative">
        <Icon
          name="lock"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/60"
        />
        <input
          type={visible ? "text" : "password"}
          required
          minLength={6}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className="input pl-11 pr-28"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center gap-1 px-3.5 text-xs font-semibold text-shelf-muted transition hover:text-shelf-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shelf-accent/30"
        >
          <Icon
            name={visible ? "eyeOff" : "eye"}
            className="h-3.5 w-3.5"
          />
          {visible ? "Скрыть" : "Показать"}
        </button>
      </div>
    </label>
  );
}
