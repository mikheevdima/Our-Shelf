"use client";

import { THEME_OPTIONS } from "@/lib/theme";
import { useTheme } from "./useTheme";

/**
 * Переключатель «Цветовая тема» для секции «Настройки» на /family.
 *
 * Нативный fieldset + legend + три radio с общим name: Tab попадает в группу
 * на выбранном варианте, стрелки переключают варианты силами браузера.
 * Выбор сразу применяется ко всему приложению и сохраняется в localStorage.
 */
export function ThemeSwitcher() {
  const { preference, setPreference } = useTheme();

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium">Цветовая тема</legend>
      <div className="flex w-full flex-col">
        {THEME_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-shelf-bg focus-within:bg-shelf-bg"
          >
            <input
              type="radio"
              name="our-shelf-theme"
              value={option.value}
              checked={preference === option.value}
              onChange={() => setPreference(option.value)}
              className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-shelf-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shelf-accent focus-visible:ring-offset-2 focus-visible:ring-offset-shelf-card"
            />
            <span className="min-w-0">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
