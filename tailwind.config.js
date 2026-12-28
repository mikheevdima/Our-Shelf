/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shelf: {
          bg: "#f6f3ec",
          "bg-strong": "#ede8dd",
          card: "#ffffff",
          line: "#e8e2d7",
          ink: "#1e2a24",
          muted: "#646b62",
          accent: "#2e5b4b",
          "accent-strong": "#23483b",
          "accent-soft": "#e7f0ea",
          clay: "#c96f3f",
          "clay-soft": "#fbece3",
          danger: "#b44535",
          "danger-strong": "#953727",
          "danger-soft": "#fbeae6",
          "danger-light": "#ffd5cc",
          ok: "#36734f",
          "ok-soft": "#e8f2ec",
          blue: "#476e89",
          "blue-soft": "#eaf1f6",
          gold: "#8a641b",
          "gold-soft": "#f9f1de",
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
        soft: "0 1px 2px rgba(30, 42, 36, 0.03), 0 10px 28px -20px rgba(30, 42, 36, 0.28)",
        card: "0 1px 2px rgba(30, 42, 36, 0.03), 0 22px 48px -32px rgba(30, 42, 36, 0.3)",
        lift: "0 18px 40px -18px rgba(30, 42, 36, 0.35)",
      },
    },
  },
  plugins: [],
};
