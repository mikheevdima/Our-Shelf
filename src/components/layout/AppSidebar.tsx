"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BrandMark } from "@/components/ui/Brand";
import { Icon } from "@/components/ui/Icon";
import { isNavActive, NAV_ITEMS } from "@/components/layout/navItems";

/** Боковая навигация для широких экранов; на мобильных её заменяет BottomNav. */
export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-shelf-line/70 bg-shelf-sidebar/85 px-6 py-7 backdrop-blur-xl lg:flex">
      <Link
        href="/"
        className="surface-link group flex items-center gap-3 rounded-2xl"
      >
        <BrandMark className="h-11 w-11 transition duration-300 group-hover:-rotate-3" />
        <span className="min-w-0">
          <span className="block font-display text-xl font-semibold leading-none text-shelf-ink">
            Наша полка
          </span>
          <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-shelf-muted">
            семейный помощник
          </span>
        </span>
      </Link>

      <nav aria-label="Основная навигация" className="mt-11 flex-1">
        <p className="px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-shelf-muted">
          Пространство семьи
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-shelf-accent/20",
                    active
                      ? "bg-shelf-accent-solid text-shelf-on-solid shadow-[0_16px_28px_-18px_rgba(46,91,75,0.95)]"
                      : "text-shelf-muted hover:bg-shelf-accent-soft/70 hover:text-shelf-ink",
                  )}
                >
                  <Icon
                    name={item.icon}
                    className={clsx(
                      "h-[19px] w-[19px] transition-colors",
                      active
                        ? "text-shelf-on-solid"
                        : "text-shelf-muted/80 group-hover:text-shelf-accent",
                    )}
                  />
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-white/75"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-shelf-accent-solid p-5 text-white shadow-lift">
        <span
          aria-hidden="true"
          className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-white/10 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-shelf-clay/30 blur-2xl"
        />
        <div className="relative">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-shelf-gold-light">
            <Icon name="sparkles" className="h-4 w-4" />
          </span>
          <p className="mt-3 font-display text-xl leading-snug">
            Меньше рутины, больше времени друг для друга.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-white/75">
            Добавляйте дела за пару секунд — детали можно уточнить позже.
          </p>
        </div>
      </div>
    </aside>
  );
}
