"use client";

import { useMemo, useState } from "react";
import { ItemRow } from "@/components/items/ItemRow";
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

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        if (typeFilter !== "all" && i.type !== typeFilter) return false;
        if (statusFilter !== "all" && i.status !== statusFilter) return false;
        if (assigneeFilter === "none" && i.assignee_ids.length > 0) return false;
        if (
          assigneeFilter !== "all" &&
          assigneeFilter !== "none" &&
          !i.assignee_ids.includes(assigneeFilter)
        )
          return false;
        return true;
      }),
    [items, typeFilter, statusFilter, assigneeFilter],
  );

  const now = Date.now();
  const isOpen = (i: Item) => i.status !== "done" && i.status !== "archived";
  const isOverdue = (i: Item) =>
    isOpen(i) && i.due_at != null && Date.parse(i.due_at) < now;

  const overdue = filtered.filter(isOverdue);
  const fresh = filtered.filter((i) => i.status === "new" && !isOverdue(i));
  const inWork = filtered.filter(
    (i) =>
      (i.status === "planned" || i.status === "in_progress") && !isOverdue(i),
  );
  const done = filtered.filter((i) => i.status === "done");

  const groups: { title: string; items: Item[]; danger?: boolean }[] = [
    { title: "Просрочено", items: overdue, danger: true },
    { title: "Новые", items: fresh },
    { title: "В работе", items: inWork },
    { title: "Готово", items: done },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <select
          className="input text-sm"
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
        <select
          className="input text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          aria-label="Фильтр по статусу"
        >
          <option value="all">Все статусы</option>
          {(Object.keys(STATUS_LABELS) as ItemStatus[])
            .filter((s) => s !== "archived")
            .map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
        </select>
        <select
          className="input text-sm"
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
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-shelf-muted">
          Пока пусто — добавьте первое дело через «Что нужно?».
        </p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-shelf-muted">
          Ничего не найдено — измените фильтры.
        </p>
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
                      danger={isOverdue(item)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))
      )}
    </div>
  );
}
