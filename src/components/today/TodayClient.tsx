"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemRow } from "@/components/items/ItemRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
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
      <div
        className="card border-dashed text-sm text-shelf-muted"
        aria-busy="true"
      >
        Загрузка…
      </div>
    );
  }

  const { todayEnd, weekEnd } = todayWindow(now);

  // «Сегодня» показывает только активные дела (серверный фильтр продублирован,
  // чтобы закрытые и архивные не попали в группы при иных входных данных).
  const activeItems = items.filter(
    (i) =>
      i.status === "new" || i.status === "planned" || i.status === "in_progress",
  );

  const isOverdue = (i: Item) => {
    const t = dueTime(i);
    return t != null && t < now;
  };
  const isToday = (i: Item) => {
    const t = dueTime(i);
    return t != null && t >= now && t < todayEnd;
  };
  const isThisWeek = (i: Item) => {
    const t = dueTime(i);
    return t != null && t >= todayEnd && t < weekEnd;
  };

  // Просрочка/сегодня/неделя считаются по всем активным делам — для сводки.
  const overdueAll = activeItems.filter(isOverdue);
  const todayAll = activeItems.filter(isToday);
  const weekAll = activeItems.filter(isThisWeek);

  // Срочные активные дела (включая дела без срока) — в закреплённом блоке
  // «Срочно» над временны́ми группами; в остальных группах их нет.
  const urgent = activeItems.filter((i) => i.is_urgent);
  const overdue = overdueAll.filter((i) => !i.is_urgent);
  const today = todayAll.filter((i) => !i.is_urgent);
  const week = weekAll.filter((i) => !i.is_urgent);

  // В счётчике — только несрочные дела без срока: срочные уже видны в «Срочно».
  const noDueCount = activeItems.filter(
    (i) => !i.is_urgent && i.due_at == null,
  ).length;

  const groups: {
    title: string;
    items: Item[];
    danger?: boolean;
    withTime?: boolean;
    tone: "danger" | "accent" | "blue";
  }[] = [
    { title: "Срочно", items: urgent, tone: "danger" },
    { title: "Просрочено", items: overdue, danger: true, withTime: true, tone: "danger" },
    { title: "На сегодня", items: today, withTime: true, tone: "accent" },
    { title: "Ближайшие 7 дней", items: week, tone: "blue" },
  ];
  const hasAnything = groups.some((g) => g.items.length > 0);

  const dateLabel = new Date(now).toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const stats = [
    {
      label: "Просрочено",
      count: overdueAll.length,
      icon: "alertCircle" as const,
      card: "border-shelf-danger/10 bg-shelf-danger-soft",
      labelClass: "text-shelf-danger",
      valueClass: "text-shelf-danger",
      iconClass: "text-shelf-danger/60",
    },
    {
      label: "Сегодня",
      count: todayAll.length,
      icon: "calendar" as const,
      card: "border-shelf-accent/10 bg-shelf-accent-soft",
      labelClass: "text-shelf-accent",
      valueClass: "text-shelf-accent",
      iconClass: "text-shelf-accent/60",
    },
    {
      label: "На неделе",
      count: weekAll.length,
      icon: "clock" as const,
      card: "border-shelf-blue/10 bg-shelf-blue-soft",
      labelClass: "text-shelf-blue",
      valueClass: "text-shelf-blue",
      iconClass: "text-shelf-blue/60",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="page-enter flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2.5 text-sm font-semibold text-shelf-ink">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-shelf-card text-shelf-accent shadow-soft">
            <Icon name="calendar" className="h-4 w-4" />
          </span>
          <span className="capitalize">{dateLabel}</span>
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-shelf-line bg-shelf-card/70 px-3.5 py-2 text-xs font-semibold text-shelf-accent transition hover:border-shelf-accent/20 hover:bg-shelf-card"
        >
          <Icon name="plus" className="h-3.5 w-3.5" />
          Добавить дело
        </Link>
      </div>

      <div className="page-enter-delayed grid grid-cols-3 gap-2.5 sm:gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-[1.4rem] border p-3 shadow-soft sm:p-4 ${stat.card}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[10px] font-bold uppercase tracking-[0.12em] sm:text-[11px] ${stat.labelClass}`}
              >
                {stat.label}
              </span>
              <Icon
                name={stat.icon}
                className={`hidden h-4 w-4 sm:block ${stat.iconClass}`}
              />
            </div>
            <p
              className={`mt-2 font-display text-3xl font-semibold tabular-nums sm:text-4xl ${stat.valueClass}`}
            >
              {stat.count}
            </p>
          </div>
        ))}
      </div>

      {!hasAnything ? (
        <EmptyState
          icon="checkCircle"
          title="На сегодня всё спокойно"
          description={
            <>
              Нет просроченных дел, на сегодня и на ближайшую неделю ничего не
              назначено.{" "}
              <Link
                href="/"
                className="font-semibold text-shelf-accent underline decoration-shelf-accent/30 underline-offset-4"
              >
                Открыть полку
              </Link>
            </>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {groups
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <section key={g.title}>
                <SectionHeading tone={g.tone} count={g.items.length}>
                  {g.title}
                </SectionHeading>
                <ul className="flex flex-col gap-2.5">
                  {g.items.map((item) => (
                    <li key={item.id}>
                      <ItemRow
                        item={item}
                        members={members}
                        danger={g.danger || isOverdue(item)}
                        withTime={g.withTime || isOverdue(item) || isToday(item)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}

      {noDueCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-shelf-line bg-shelf-card/45 px-4 py-3 text-xs text-shelf-muted">
          <span>Дела без срока ({noDueCount})</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-semibold text-shelf-accent transition hover:text-shelf-accent-hover"
          >
            На полке
            <Icon name="arrowRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
