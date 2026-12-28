"use client";

import { useTheme } from "./useTheme";

/**
 * Невидимый компонент, смонтированный в корневом layout.
 *
 * Подписывает приложение на тему на всё время жизни документа: так «Системная»
 * следит за prefers-color-scheme на любом экране (не только там, где виден
 * переключатель), а смена темы в другой вкладке подхватывается через storage.
 */
export function ThemeSync() {
  useTheme();
  return null;
}
