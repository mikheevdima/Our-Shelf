"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemRow } from "@/components/items/ItemRow";
import { dueTime, todayWindow } from "@/lib/dates";
import type { FamilyMember, Item } from "@/types";

/**
 * «Сегодня»: просроченные, на сегодня и на ближайшие 7 дней.
 * Границы дней — в часовом поясе пользователя (как overdue на полке).
 */
export function TodayClient({
  items,
  members,
}: {
  items: Item[];
  members: FamilyMember[];
}) {
  // Границы дней зависят от TZ браузера, а сервер рендерит в UTC.
  // Группы считаем только после монтирования — иначе hydration mismatch.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
  }, []);

  if (now == null) {
    return (
      <div className="card border-dashed text-sm text-shelf-muted">
        Загрузка…
      </div>
    );
  }

  const { todayEnd, weekEnd } = todayWindow(now);

  const overdue = items.filter((i) => {
    const t = dueTime(i);
    return t != null && t < now;
  });
  const today = items.filter((i) => {
    const t = dueTime(i);
    return t != null && t >= now && t < todayEnd;
  });
  const week = items.filter((i) => {
    const t = dueTime(i);
    return t != null && t >= todayEnd && t < weekEnd;
  });
  const noDueCount = items.filter((i) => i.due_at == null).length;

  const groups: {
    title: string;
    items: Item[];
    danger?: boolean;
    withTime?: boolean;
  }[] = [
    { title: "Просрочено", items: overdue, danger: true, withTime: true },
    { title: "На сегодня", items: today, withTime: true },
    { title: "Ближайшие 7 дней", items: week },
  ];
  const hasAnything = groups.some((g) => g.items.length > 0);

  return (
    <div className="flex flex-col gap-4">
      {!hasAnything ? (
        <div className="card border-dashed text-sm text-shelf-muted">
          Нет просроченных дел, на сегодня и на ближайшую неделю ничего не
          назначено.{" "}
          <Link href="/" className="text-shelf-accent underline">
            Открыть полку
          </Link>
        </div>
      ) : (
        groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <section key={g.title}>
              <h2
                className={
                  g.danger
                    ? "mb-2 text-sm font-semibold text-shelf-danger"
                    : "mb-2 text-sm font-semibold text-shelf-muted"
                }
              >
                {g.title} ({g.items.length})
              </h2>
              <ul className="flex flex-col gap-2">
                {g.items.map((item) => (
                  <li key={item.id}>
                    <ItemRow
                      item={item}
                      members={members}
                      danger={g.danger}
                      withTime={g.withTime}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))
      )}

      {noDueCount > 0 && (
        <p className="text-xs text-shelf-muted">
          Дела без срока ({noDueCount}) — на{" "}
          <Link href="/" className="text-shelf-accent underline">
            полке
          </Link>
          .
        </p>
      )}
    </div>
  );
}
