/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shelf: {
          bg: "#faf9f7",
          card: "#ffffff",
          line: "#e7e5e0",
          ink: "#1c1b18",
          muted: "#6f6b62",
          accent: "#7a5c3e",
          danger: "#b3402f",
          ok: "#3f7d4f",
        },
      },
    },
  },
  plugins: [],
};
