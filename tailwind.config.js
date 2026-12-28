/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Семантическая палитра темы: значения — CSS-переменные из
        // src/app/globals.css (блоки :root/[data-theme="light"] и [data-theme="dark"]).
        // Поэтому все утилиты bg-/text-/border-/ring-/accent-/placeholder-shelf-*
        // автоматически следуют выбранной теме.
        shelf: {
          bg: "var(--color-bg)",
          card: "var(--color-card)",
          line: "var(--color-line)",
          // Границы интерактивных элементов (.input, .btn-secondary) — ≥3:1 к фону.
          control: "var(--color-control)",
          ink: "var(--color-ink)",
          muted: "var(--color-muted)",
          accent: "var(--color-accent)",
          danger: "var(--color-danger)",
          ok: "var(--color-ok)",
          // Текст на сплошной заливке accent/danger/ok (кнопки, бейджи).
          "on-solid": "var(--color-on-solid)",
        },
      },
    },
  },
  plugins: [],
};
