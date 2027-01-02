"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Icon } from "@/components/ui/Icon";
import { isNavActive, NAV_ITEMS } from "@/components/layout/navItems";

/** Плавающая нижняя навигация для мобильных экранов. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-8 lg:hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-shelf-bg via-shelf-bg/80 to-transparent"
      />
      <nav
        aria-label="Основная навигация"
        className="pointer-events-auto relative mx-auto flex max-w-md items-center gap-1 rounded-[1.9rem] border border-shelf-line/70 bg-shelf-card/90 p-1.5 shadow-[0_20px_50px_-18px_rgba(30,42,36,0.4)] backdrop-blur-xl"
      >
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[1.4rem] px-1 py-2 text-[10px] font-semibold leading-none transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shelf-accent/30",
                active
                  ? "bg-shelf-ink text-shelf-inverse shadow-soft"
                  : "text-shelf-muted hover:bg-shelf-bg/80 hover:text-shelf-ink",
              )}
            >
              <Icon name={item.icon} className="h-[19px] w-[19px]" />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
