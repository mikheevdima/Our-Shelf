"use client";

import { useEffect, useState } from "react";
import { dueTime, formatMinutes, todayWindow } from "@/lib/dates";
import type { FamilyMember, Item } from "@/types";

/**
 * «Нагрузка»: участник → открытые дела → минуты за неделю.
 * Минуты — сумма оценок времени открытых дел со сроком в окне
 * «просрочка + сегодня + 7 дней» (то же окно, что на экране «Сегодня»).
 */
export function LoadClient({
  items,
  members,
  meId,
}: {
  items: Item[];
  members: FamilyMember[];
  meId: string;
}) {
  // Окно недели зависит от TZ браузера, а сервер рендерит в UTC.
  // Считаем только после монтирования — иначе hydration mismatch.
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

  const { weekEnd } = todayWindow(now);

  const minutesInWindow = (list: Item[]) =>
    list.reduce((sum, i) => {
      const t = dueTime(i);
      return t != null && t < weekEnd ? sum + (i.effort_minutes ?? 0) : sum;
    }, 0);

  const rows = members
    .map((m) => {
      const mine = items.filter((i) => i.assignee_id === m.user_id);
      return {
        id: m.user_id,
        name: m.display_name,
        open: mine.length,
        minutes: minutesInWindow(mine),
      };
    })
    .sort((a, b) => b.minutes - a.minutes || b.open - a.open);

  const unassigned = items.filter((i) => i.assignee_id == null);

  return (
    <div className="flex flex-col gap-3">
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-shelf-line text-left text-xs text-shelf-muted">
              <th className="px-4 py-2 font-medium">Участник</th>
              <th className="px-2 py-2 text-right font-medium">Открыто</th>
              <th className="whitespace-nowrap px-4 py-2 text-right font-medium">
                Минут за неделю
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-shelf-line last:border-0">
                <td className="max-w-[8rem] truncate px-4 py-2">
                  {r.name}
                  {r.id === meId && (
                    <span className="text-shelf-muted"> (вы)</span>
                  )}
                </td>
                <td className="px-2 py-2 text-right tabular-nums">{r.open}</td>
                <td className="whitespace-nowrap px-4 py-2 text-right tabular-nums">
                  {formatMinutes(r.minutes)}
                </td>
              </tr>
            ))}
            {unassigned.length > 0 && (
              <tr className="text-shelf-muted">
                <td className="px-4 py-2">Без ответственного</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {unassigned.length}
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right tabular-nums">
                  {formatMinutes(minutesInWindow(unassigned))}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-shelf-muted">
        Открыто — дела в статусах «Новое», «Запланировано», «В работе». Минуты —
        сумма оценок времени дел со сроком в ближайшие 7 дней, включая
        просроченные и сегодняшние.
      </p>

      {items.length === 0 && (
        <p className="text-sm text-shelf-muted">
          Открытых дел пока нет — нагрузка нулевая.
        </p>
      )}
    </div>
  );
}
