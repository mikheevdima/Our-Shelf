"use client";

import { THEME_OPTIONS, type ThemePreference } from "@/lib/theme";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useTheme } from "./useTheme";

const OPTION_ICONS: Record<ThemePreference, IconName> = {
  light: "sun",
  dark: "moon",
  system: "monitor",
};

/**
 * Переключатель «Цветовая тема» для секции «Настройки» на /family.
 *
 * Нативный fieldset + legend + три radio с общим name: Tab попадает в группу,
 * стрелки переключают варианты силами браузера. Визуально — три карточки;
 * сам radio остаётся в DOM (sr-only) и получает видимое кольцо фокуса на
 * соседнем элементе через peer-focus-visible.
 * Выбор сразу применяется ко всему приложению и сохраняется в localStorage.
 */
export function ThemeSwitcher() {
  const { preference, setPreference } = useTheme();

  return (
    <fieldset className="min-w-0" aria-describedby="theme-hint">
      <legend className="eyebrow">Цветовая тема</legend>
      <div className="mt-2.5 grid w-full grid-cols-3 gap-2">
        {THEME_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="relative block min-w-0 cursor-pointer"
          >
            <input
              type="radio"
              name="our-shelf-theme"
              value={option.value}
              checked={preference === option.value}
              onChange={() => setPreference(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-[72px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-shelf-line bg-shelf-card px-2 py-3 text-center text-[11px] font-bold leading-none text-shelf-muted transition duration-200 hover:border-shelf-accent/40 hover:text-shelf-ink peer-checked:border-shelf-accent peer-checked:bg-shelf-accent-soft peer-checked:text-shelf-accent peer-focus-visible:ring-4 peer-focus-visible:ring-shelf-accent/25 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-shelf-card sm:text-xs">
              <Icon name={OPTION_ICONS[option.value]} className="h-5 w-5" />
              <span className="max-w-full truncate">{option.label}</span>
            </span>
          </label>
        ))}
      </div>
      <p id="theme-hint" className="mt-2.5 text-xs leading-relaxed text-shelf-muted">
        Выбор сохраняется на этом устройстве в браузере.
      </p>
    </fieldset>
  );
}
