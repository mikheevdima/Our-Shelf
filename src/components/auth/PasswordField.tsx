"use client";

import { useState } from "react";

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
