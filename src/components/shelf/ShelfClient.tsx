"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { ItemRow } from "@/components/items/ItemRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  type FamilyMember,
  type Item,
  type ItemStatus,
  type ItemType,
} from "@/types";

type TypeFilter = "all" | ItemType;
type StatusFilter = "all" | Exclude<ItemStatus, "archived">;
type AssigneeFilter = "all" | "none" | string;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "new", label: "Новые" },
  { value: "planned", label: "Запланировано" },
  { value: "in_progress", label: "В работе" },
  { value: "done", label: "Готово" },
];

const GROUP_TONES = {
  danger: "danger",
  accent: "accent",
  blue: "blue",
  default: "default",
} as const;

/** Список полки: фильтры (тип, статус, ответственный) и группы по состоянию. */
export function ShelfClient({
  items,
  members,
}: {
  items: Item[];
  members: FamilyMember[];
}) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilter>("all");

  const contextItems = useMemo(
    () =>
      items.filter((i) => {
        if (typeFilter !== "all" && i.type !== typeFilter) return false;
        if (assigneeFilter === "none" && i.assignee_ids.length > 0) return false;
        if (
          assigneeFilter !== "all" &&
          assigneeFilter !== "none" &&
          !i.assignee_ids.includes(assigneeFilter)
        )
          return false;
        return true;
      }),
    [items, typeFilter, assigneeFilter],
  );

  const counts = useMemo(() => {
    const next: Record<StatusFilter, number> = {
      all: contextItems.length,
      new: 0,
      planned: 0,
      in_progress: 0,
      done: 0,
    };
    for (const item of contextItems) {
      if (item.status !== "archived") next[item.status] += 1;
    }
    return next;
  }, [contextItems]);

  const filtered = useMemo(
    () =>
      contextItems.filter(
        (item) => statusFilter === "all" || item.status === statusFilter,
      ),
    [contextItems, statusFilter],
  );

  const hasActiveFilters =
    typeFilter !== "all" || statusFilter !== "all" || assigneeFilter !== "all";

  function resetFilters() {
    setTypeFilter("all");
    setStatusFilter("all");
    setAssigneeFilter("all");
  }

  const now = Date.now();
  const isOpen = (i: Item) => i.status !== "done" && i.status !== "archived";
  const isOverdue = (i: Item) =>
    isOpen(i) && i.due_at != null && Date.parse(i.due_at) < now;

  // Срочные дела выносятся в отдельный закреплённый блок над всеми группами.
  // В статусных группах они не дублируются; счётчики статусов выше их учитывают.
  const urgent = filtered.filter(
    (i) => i.is_urgent && i.status !== "archived",
  );
  const overdue = filtered.filter((i) => !i.is_urgent && isOverdue(i));
  const fresh = filtered.filter(
    (i) => !i.is_urgent && i.status === "new" && !isOverdue(i),
  );
  const inWork = filtered.filter(
    (i) =>
      !i.is_urgent &&
      (i.status === "planned" || i.status === "in_progress") && !isOverdue(i),
  );
  const done = filtered.filter(
    (i) => !i.is_urgent && i.status === "done",
  );

  const groups: {
    title: string;
    items: Item[];
    danger?: boolean;
    tone: (typeof GROUP_TONES)[keyof typeof GROUP_TONES];
  }[] = [
    { title: "Срочно", items: urgent, danger: true, tone: GROUP_TONES.danger },
    { title: "Просрочено", items: overdue, danger: true, tone: GROUP_TONES.danger },
    { title: "Новые", items: fresh, tone: GROUP_TONES.accent },
    { title: "В работе", items: inWork, tone: GROUP_TONES.blue },
    { title: "Готово", items: done, tone: GROUP_TONES.default },
  ];

  if (items.length === 0) {
    return (
      <EmptyState
        icon="shelf"
        title="На полке пока тихо"
        description="Добавьте первое дело в поле выше — остальное можно уточнить в карточке."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[1.75rem] border border-shelf-line/70 bg-shelf-card/60 p-3 shadow-soft backdrop-blur-md sm:p-4">
        <div
          className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
          role="group"
          aria-label="Фильтр по статусу"
        >
          {STATUS_OPTIONS.map((option) => {
            const active = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(option.value)}
                className={clsx(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-shelf-accent/20",
                  active
                    ? "bg-shelf-ink text-shelf-inverse shadow-soft"
                    : "bg-shelf-card/70 text-shelf-muted hover:bg-shelf-card hover:text-shelf-ink",
                )}
              >
                {option.label}
                <span
                  className={clsx(
                    "min-w-[1.15rem] rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    active
                      ? "bg-shelf-inverse/15 text-shelf-inverse"
                      : "bg-shelf-bg-strong/80 text-shelf-muted",
                  )}
                >
                  {counts[option.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <label className="relative block min-w-0">
            <span className="sr-only">Тип</span>
            <Icon
              name="tag"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/70"
            />
            <select
              className="input h-11 w-full appearance-none py-0 pl-10 pr-9 text-[13px] font-medium sm:text-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
              aria-label="Фильтр по типу"
            >
              <option value="all">Все типы</option>
              {(Object.keys(TYPE_LABELS) as ItemType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </select>
            <Icon
              name="chevronDown"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/60"
            />
          </label>

          <label className="relative block min-w-0">
            <span className="sr-only">Ответственный</span>
            <Icon
              name="user"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/70"
            />
            <select
              className="input h-11 w-full appearance-none py-0 pl-10 pr-9 text-[13px] font-medium sm:text-sm"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Фильтр по ответственному"
            >
              <option value="all">Все участники</option>
              <option value="none">Без ответственного</option>
              {members.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {m.display_name}
                </option>
              ))}
            </select>
            <Icon
              name="chevronDown"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/60"
            />
          </label>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between gap-2 px-1 text-xs">
            <span className="text-shelf-muted">
              Найдено:{" "}
              <span className="font-bold text-shelf-ink">{filtered.length}</span>
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-shelf-accent transition hover:text-shelf-accent-hover"
            >
              <Icon name="x" className="h-3.5 w-3.5" />
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="sliders"
          title="Ничего не нашлось"
          description="Попробуйте изменить статус, тип или ответственного."
          tone="blue"
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary text-xs"
            >
              Сбросить фильтры
            </button>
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
                        danger={isOverdue(item)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
