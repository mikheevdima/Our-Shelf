"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const TABS = [
  { href: "/", label: "Полка", icon: "🗂️" },
  { href: "/today", label: "Сегодня", icon: "📅" },
  { href: "/load", label: "Нагрузка", icon: "⚖️" },
  { href: "/budget", label: "Бюджет", icon: "💰" },
  { href: "/family", label: "Семья", icon: "🏠" },
];

export function BottomNav() {
  const pathname = usePathname();

  // Навигация не нужна на экранах входа и онбординга
  if (pathname.startsWith("/login") || pathname.startsWith("/onboarding") || pathname.startsWith("/reset-password")) {
    return null;
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-md border-t border-shelf-line bg-shelf-card">
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={clsx(
                  "flex flex-col items-center gap-0.5 py-2 text-xs",
                  active ? "font-semibold text-shelf-accent" : "text-shelf-muted",
                )}
              >
                <span aria-hidden className="text-lg leading-none">
                  {tab.icon}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
