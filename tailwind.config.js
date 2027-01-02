/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Семантическая палитра темы: RGB-каналы заданы в src/app/globals.css
        // для блоков :root/[data-theme="light"] и [data-theme="dark"].
        // Формат rgb(var(...) / <alpha-value>) сохраняет работу модификаторов
        // прозрачности (bg-shelf-card/80, ring-shelf-accent/20 и т. п.).
        shelf: {
          bg: "rgb(var(--color-bg) / <alpha-value>)",
          "bg-strong": "rgb(var(--color-bg-strong) / <alpha-value>)",
          card: "rgb(var(--color-card) / <alpha-value>)",
          line: "rgb(var(--color-line) / <alpha-value>)",
          control: "rgb(var(--color-control) / <alpha-value>)",
          ink: "rgb(var(--color-ink) / <alpha-value>)",
          muted: "rgb(var(--color-muted) / <alpha-value>)",
          // Текстовый/фокусный акцент; в тёмной теме светлее фона.
          accent: "rgb(var(--color-accent) / <alpha-value>)",
          "accent-hover": "rgb(var(--color-accent-hover) / <alpha-value>)",
          // Сплошные заливки с белым текстом (hero-панели, активные пункты).
          "accent-solid": "rgb(var(--color-accent-solid) / <alpha-value>)",
          "accent-strong": "rgb(var(--color-accent-strong) / <alpha-value>)",
          "accent-soft": "rgb(var(--color-accent-soft) / <alpha-value>)",
          "accent-grad": "rgb(var(--color-accent-grad) / <alpha-value>)",
          "accent-glow": "rgb(var(--color-accent-glow) / <alpha-value>)",
          "on-accent": "rgb(var(--color-on-accent) / <alpha-value>)",
          "on-solid": "rgb(var(--color-on-solid) / <alpha-value>)",
          inverse: "rgb(var(--color-inverse) / <alpha-value>)",
          clay: "rgb(var(--color-clay) / <alpha-value>)",
          "clay-ink": "rgb(var(--color-clay-ink) / <alpha-value>)",
          "clay-soft": "rgb(var(--color-clay-soft) / <alpha-value>)",
          danger: "rgb(var(--color-danger) / <alpha-value>)",
          "danger-solid": "rgb(var(--color-danger-solid) / <alpha-value>)",
          "danger-strong": "rgb(var(--color-danger-strong) / <alpha-value>)",
          "danger-soft": "rgb(var(--color-danger-soft) / <alpha-value>)",
          "danger-light": "rgb(var(--color-danger-light) / <alpha-value>)",
          ok: "rgb(var(--color-ok) / <alpha-value>)",
          "ok-soft": "rgb(var(--color-ok-soft) / <alpha-value>)",
          blue: "rgb(var(--color-blue) / <alpha-value>)",
          "blue-soft": "rgb(var(--color-blue-soft) / <alpha-value>)",
          gold: "rgb(var(--color-gold) / <alpha-value>)",
          "gold-soft": "rgb(var(--color-gold-soft) / <alpha-value>)",
          "gold-light": "rgb(var(--color-gold-light) / <alpha-value>)",
          violet: "rgb(var(--color-violet) / <alpha-value>)",
          "violet-soft": "rgb(var(--color-violet-soft) / <alpha-value>)",
          sidebar: "rgb(var(--color-sidebar) / <alpha-value>)",
          "blob-1": "rgb(var(--color-blob-1) / <alpha-value>)",
          "blob-2": "rgb(var(--color-blob-2) / <alpha-value>)",
          "blob-3": "rgb(var(--color-blob-3) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: [
          '"Manrope Variable"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        display: ['"Lora Variable"', "Georgia", "serif"],
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
      },
    },
  },
  plugins: [],
};
