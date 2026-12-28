import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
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
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1917" },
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
      <body className="mx-auto flex min-h-screen w-full max-w-md flex-col">
        {/* Подписка на тему на всё время жизни документа (matchMedia, storage). */}
        <ThemeSync />
        <main className="flex-1 px-4 pb-24 pt-4">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
