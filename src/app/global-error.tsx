"use client";

import "@fontsource-variable/lora";
import "@fontsource-variable/manrope";
import "./globals.css";
import { BrandMark } from "@/components/ui/Brand";
import { Icon } from "@/components/ui/Icon";
import { ThemeSync } from "@/components/theme/ThemeSync";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

/** Boundary корневых ошибок: заменяет root layout, поэтому свои html/body и стили. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-shelf-bg font-sans text-shelf-ink antialiased">
        <ThemeSync />
        <main className="flex min-h-screen items-center justify-center px-4 py-10">
          <div className="card flex w-full max-w-md flex-col items-center px-6 py-10 text-center sm:px-10">
            <BrandMark className="h-12 w-12" />
            <p className="eyebrow mt-5">Что-то пошло не так</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-shelf-ink">
              Произошла ошибка
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-shelf-muted">
              Попробуйте ещё раз или обновите страницу.
            </p>
            <button
              type="button"
              className="btn-primary mt-6 h-11"
              onClick={() => reset()}
            >
              <Icon name="sparkles" className="h-4 w-4" />
              Попробовать снова
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
