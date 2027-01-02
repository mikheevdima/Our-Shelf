import type { Metadata, Viewport } from "next";
import "@fontsource-variable/lora";
import "@fontsource-variable/manrope";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { ThemeSync } from "@/components/theme/ThemeSync";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Наша полка",
  description:
    "Семейное приложение: потребности, дела, покупки и события на общей полке.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ec" },
    { media: "(prefers-color-scheme: dark)", color: "#121915" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme на <html> выставляет inline-скрипт ниже до гидратации, поэтому
    // React не должен предупреждать о расхождении этого атрибута.
    <html lang="ru" suppressHydrationWarning>
      <head>
        {/* Блокирующий синхронный скрипт: определяет тему из localStorage/matchMedia
            и выставляет data-theme до первой отрисовки — без вспышки светлой темы. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen w-full">
        {/* Подписка на тему на всё время жизни документа (matchMedia, storage). */}
        <ThemeSync />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
