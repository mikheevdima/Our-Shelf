"use client";

import "./globals.css";
import { ThemeSync } from "@/components/theme/ThemeSync";

/** Boundary корневых ошибок: заменяет root layout, поэтому свои html/body и стили. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru">
      <body className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-shelf-bg text-shelf-ink antialiased">
        {/* global-error заменяет root layout, поэтому подписку на тему монтируем здесь. */}
        <ThemeSync />
        <main className="flex flex-1 flex-col items-start gap-3 px-4 pt-6">
          <h1 className="text-xl font-bold">Что-то пошло не так</h1>
          <p className="text-sm text-shelf-muted">
            Произошла ошибка. Попробуйте ещё раз или обновите страницу.
          </p>
          <button type="button" className="btn-primary" onClick={() => reset()}>
            Попробовать снова
          </button>
        </main>
      </body>
    </html>
  );
}
