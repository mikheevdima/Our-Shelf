import type { IconName } from "@/components/ui/Icon";

export const NAV_ITEMS: {
  href: string;
  label: string;
  icon: IconName;
}[] = [
  { href: "/", label: "Полка", icon: "shelf" },
  { href: "/today", label: "Сегодня", icon: "calendar" },
  { href: "/load", label: "Нагрузка", icon: "scale" },
  { href: "/budget", label: "Бюджет", icon: "wallet" },
  { href: "/family", label: "Семья", icon: "users" },
];

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/items/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
