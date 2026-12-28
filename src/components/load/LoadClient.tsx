"use client";

import type { FamilyMember, Item } from "@/types";

/**
 * «Нагрузка»: участник → количество открытых дел.
 * Оценка времени убрана, поэтому экран не зависит от часового пояса
 * и считается сразу, без mount-gating.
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
  const rows = members
    .map((m) => ({
      id: m.user_id,
      name: m.display_name,
      open: items.filter((i) => i.assignee_ids.includes(m.user_id)).length,
    }))
    .sort((a, b) => b.open - a.open);

  const unassigned = items.filter((i) => i.assignee_ids.length === 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-shelf-line text-left text-xs text-shelf-muted">
              <th className="px-4 py-2 font-medium">Участник</th>
              <th className="px-2 py-2 text-right font-medium">Открыто</th>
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
              </tr>
            ))}
            {unassigned.length > 0 && (
              <tr className="text-shelf-muted">
                <td className="px-4 py-2">Без ответственного</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {unassigned.length}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-shelf-muted">
        Открыто — дела в статусах «Новое», «Запланировано», «В работе».
        Участники отсортированы по убыванию количества открытых дел.
      </p>

      {items.length === 0 && (
        <p className="text-sm text-shelf-muted">
          Открытых дел пока нет — нагрузка нулевая.
        </p>
      )}
    </div>
  );
}
