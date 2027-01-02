"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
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
  const maxOpen = Math.max(1, ...rows.map((r) => r.open));

  if (items.length === 0) {
    return (
      <EmptyState
        icon="scale"
        title="Нагрузка пока нулевая"
        description="Открытых дел нет — самое время добавить что-нибудь на полку."
        action={
          <Link href="/" className="btn-secondary text-xs">
            <Icon name="plus" className="h-4 w-4" />
            На полку
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="page-enter-delayed grid grid-cols-2 gap-2.5 sm:gap-3">
        <div className="flex items-center gap-3 rounded-[1.5rem] border border-shelf-line/70 bg-shelf-card p-4 shadow-soft">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-shelf-accent-soft text-shelf-accent">
            <Icon name="clipboard" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-shelf-muted">
              Открытых дел
            </p>
            <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-shelf-ink">
              {items.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-[1.5rem] border border-shelf-line/70 bg-shelf-card p-4 shadow-soft">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-shelf-clay-soft text-shelf-clay-ink">
            <Icon name="user" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-shelf-muted">
              Без ответственного
            </p>
            <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-shelf-ink">
              {unassigned.length}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-shelf-line/70 bg-shelf-card shadow-card">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-shelf-line/70 text-left">
              <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.15em] text-shelf-muted sm:px-6">
                Участник
              </th>
              <th className="px-4 py-3.5 text-right text-[10px] font-bold uppercase tracking-[0.15em] text-shelf-muted sm:px-6">
                Открыто
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-shelf-line/60">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <Avatar name={r.name} userId={r.id} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-shelf-ink">
                        {r.name}
                        {r.id === meId && (
                          <span className="ml-1.5 text-xs font-medium text-shelf-muted">
                            (вы)
                          </span>
                        )}
                      </p>
                      <div className="mt-2 h-1.5 w-full max-w-[13rem] overflow-hidden rounded-full bg-shelf-bg-strong/80">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-shelf-accent-solid to-shelf-accent-grad transition-[width] duration-500"
                          style={{
                            width: `${r.open > 0 ? Math.max((r.open / maxOpen) * 100, 4) : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-right align-top sm:px-6">
                  <span className="font-display text-2xl font-semibold tabular-nums text-shelf-ink">
                    {r.open}
                  </span>
                </td>
              </tr>
            ))}
            {unassigned.length > 0 && (
              <tr className="bg-shelf-clay-soft/40">
                <td className="px-4 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-shelf-card text-shelf-clay-ink ring-2 ring-shelf-card">
                      <Icon name="user" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-shelf-ink">
                        Без ответственного
                      </p>
                      <p className="mt-0.5 text-xs text-shelf-muted">
                        Дела ждут своего человека
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-right align-top sm:px-6">
                  <span className="font-display text-2xl font-semibold tabular-nums text-shelf-clay-ink">
                    {unassigned.length}
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl bg-shelf-card/45 px-4 py-3 text-xs leading-relaxed text-shelf-muted">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Открыто — дела в статусах «Новое», «Запланировано», «В работе».
          Участники отсортированы по убыванию количества открытых дел.
        </p>
      </div>
    </div>
  );
}
