"use client";

import { useSyncExternalStore } from "react";
import {
  getServerThemeSnapshot,
  getThemeSnapshot,
  setThemePreference,
  subscribeTheme,
  type ThemeSnapshot,
} from "@/lib/theme";

/**
 * Текущее состояние темы для клиентских компонентов.
 *
 * useSyncExternalStore отдаёт при гидратации серверный снимок («Светлая»),
 * а сразу после неё — актуальный из localStorage/matchMedia. Поэтому разметка
 * сервера и клиента при гидратации совпадает (нет ошибок гидратации), а
 * сохранённая тема всё равно применена к <html> ещё inline-скриптом.
 */
export function useTheme(): ThemeSnapshot & {
  setPreference: (preference: ThemeSnapshot["preference"]) => void;
} {
  const snapshot = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  return {
    preference: snapshot.preference,
    resolved: snapshot.resolved,
    setPreference: setThemePreference,
  };
}
