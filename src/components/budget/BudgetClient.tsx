"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  deleteBudgetLimitAction,
  setBudgetLimitAction,
} from "@/app/budget/actions";
import type { BudgetLimit, FamilyMember, Item } from "@/types";

const NO_CATEGORY = "Без категории";

function monthKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// numeric(10,2) из PostgREST приходит как JS number: суммы без округления
// дают FP-хвосты и ложное «Превышение» при точном равенстве трат лимиту.
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * «Бюджет»: лимиты по категориям на месяц, траты по закрытым покупкам,
 * подсветка превышений. Месяц считается в часовом поясе пользователя;
 * как и на «Сегодня», рендерим только после монтирования (SSR на сервере в UTC).
 */
export function BudgetClient({
  limits,
  purchases,
  members,
}: {
  limits: BudgetLimit[];
  purchases: Item[];
  members: FamilyMember[];
}) {
  const [month, setMonth] = useState<string | null>(null);
  const [formCategory, setFormCategory] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    setMonth(monthKeyOf(new Date()));
  }, []);

  function run(fn: () => Promise<{ error?: string }>, onOk?: () => void) {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (res.error) setError(res.error);
      else {
        onOk?.();
        router.refresh();
      }
    });
  }

  if (month == null) {
    return (
      <div className="card border-dashed text-sm text-shelf-muted">
        Загрузка…
      </div>
    );
  }

  const [year, mon] = month.split("-").map(Number);
  const monthStart = new Date(year, mon - 1, 1);
  const nextMonthStart = new Date(year, mon, 1);
  const monthDateKey = `${month}-01`;
  const monthLabel = monthStart.toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric",
  });
  const isCurrent = month === monthKeyOf(new Date());

  function shiftMonth(delta: number) {
    const d = new Date(year, mon - 1 + delta, 1);
    setMonth(monthKeyOf(d));
  }

  const monthPurchases = purchases.filter((p) => {
    if (!p.completed_at) return false;
    const t = Date.parse(p.completed_at);
    return t >= monthStart.getTime() && t < nextMonthStart.getTime();
  });

  const spentByCategory = new Map<string, number>();
  for (const p of monthPurchases) {
    const key = p.category ?? NO_CATEGORY;
    spentByCategory.set(key, (spentByCategory.get(key) ?? 0) + (p.actual_cost ?? 0));
  }
  const limitByCategory = new Map<string, BudgetLimit>();
  for (const l of limits) {
    if (l.month === monthDateKey) limitByCategory.set(l.category, l);
  }
  const categorySet = new Set<string>();
  spentByCategory.forEach((_, k) => categorySet.add(k));
  limitByCategory.forEach((_, k) => categorySet.add(k));
  const categories = Array.from(categorySet).sort((a, b) => {
    if (a === NO_CATEGORY) return 1;
    if (b === NO_CATEGORY) return -1;
    return a.localeCompare(b, "ru");
  });

  const totalSpent = round2(
    monthPurchases.reduce((s, p) => s + (p.actual_cost ?? 0), 0),
  );

  const knownCategories = Array.from(
    new Set([
      ...limits.map((l) => l.category),
      ...purchases
        .map((p) => p.category)
        .filter((c): c is string => c != null && c !== ""),
    ]),
  ).sort((a, b) => a.localeCompare(b, "ru"));

  const memberNames = (userIds: string[]) =>
    userIds
      .map((id) => members.find((m) => m.user_id === id)?.display_name)
      .filter(Boolean)
      .join(", ") || "—";

  function removeLimit(id: string, category: string) {
    if (!window.confirm(`Удалить лимит по категории «${category}»?`)) return;
    run(() => deleteBudgetLimitAction(id));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="card flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn-secondary"
          aria-label="Предыдущий месяц"
          onClick={() => shiftMonth(-1)}
        >
          ‹
        </button>
        <div className="text-center">
          <p className="font-semibold capitalize">{monthLabel}</p>
          {!isCurrent && (
            <button
              type="button"
              className="text-xs text-shelf-accent underline"
              onClick={() => setMonth(monthKeyOf(new Date()))}
            >
              Текущий месяц
            </button>
          )}
        </div>
        <button
          type="button"
          className="btn-secondary"
          aria-label="Следующий месяц"
          onClick={() => shiftMonth(1)}
        >
          ›
        </button>
      </div>

      <p className="text-sm text-shelf-muted">
        Потрачено за месяц:{" "}
        <span className="font-semibold text-shelf-ink">{totalSpent} ₽</span>
      </p>

      {categories.length === 0 ? (
        <p className="text-sm text-shelf-muted">
          Нет лимитов и трат в этом месяце. Задайте лимит ниже или закройте
          покупку с категорией и фактической стоимостью.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {categories.map((cat) => {
            const spent = round2(spentByCategory.get(cat) ?? 0);
            const limitRow = limitByCategory.get(cat);
            const limit = limitRow ? round2(limitRow.limit_amount) : undefined;
            const over = limit != null && spent > limit;
            return (
              <li
                key={cat}
                className={clsx("card", over && "border-shelf-danger")}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-medium">{cat}</span>
                  {over && (
                    <span className="badge shrink-0 bg-shelf-danger text-shelf-on-solid">
                      Превышение
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-shelf-muted">
                  Потрачено{" "}
                  <span
                    className={
                      over
                        ? "font-semibold text-shelf-danger"
                        : "text-shelf-ink"
                    }
                  >
                    {spent} ₽
                  </span>
                  {limit != null ? (
                    <> из {limit} ₽</>
                  ) : (
                    <> · лимит не задан</>
                  )}
                </p>
                {limit != null && limit > 0 && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-shelf-bg">
                    <div
                      className={clsx(
                        "h-full rounded-full",
                        over ? "bg-shelf-danger" : "bg-shelf-accent",
                      )}
                      style={{ width: `${Math.min((spent / limit) * 100, 100)}%` }}
                    />
                  </div>
                )}
                {limitRow && (
                  <div className="mt-2 flex gap-3 text-xs">
                    <button
                      type="button"
                      className="text-shelf-accent underline"
                      disabled={pending}
                      onClick={() => {
                        setFormCategory(cat);
                        setFormAmount(String(limit));
                      }}
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      className="text-shelf-danger underline"
                      disabled={pending}
                      onClick={() => removeLimit(limitRow.id, cat)}
                    >
                      Удалить
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form
        className="card flex flex-col gap-3"
        action={(fd) =>
          run(() => setBudgetLimitAction(fd), () => {
            setFormCategory("");
            setFormAmount("");
          })
        }
      >
        <h2 className="text-sm font-semibold text-shelf-muted">
          Лимит на месяц ({monthLabel})
        </h2>
        <input type="hidden" name="month" value={monthDateKey} />
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Категория</span>
          <input
            name="category"
            list="budget-categories"
            required
            maxLength={60}
            placeholder="Например: продукты"
            className="input"
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value)}
          />
          <datalist id="budget-categories">
            {knownCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Сумма, ₽</span>
          <input
            name="limit_amount"
            type="number"
            required
            min={0}
            step="0.01"
            inputMode="decimal"
            placeholder="5000"
            className="input"
            value={formAmount}
            onChange={(e) => setFormAmount(e.target.value)}
          />
        </label>
        {error && <p className="text-sm text-shelf-danger">{error}</p>}
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить лимит"}
        </button>
      </form>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-shelf-muted">
          Закрытые покупки за месяц ({monthPurchases.length})
        </h2>
        {monthPurchases.length === 0 ? (
          <p className="text-sm text-shelf-muted">
            Пока нет закрытых покупок с фактической стоимостью.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {monthPurchases.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/items/${p.id}`}
                  className="card block hover:border-shelf-accent"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.title}</p>
                      <p className="mt-0.5 text-xs text-shelf-muted">
                        {p.category ?? NO_CATEGORY} · {memberNames(p.assignee_ids)} ·
                        закрыто{" "}
                        {new Date(p.completed_at!).toLocaleDateString("ru-RU")}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold">
                      {round2(p.actual_cost ?? 0)} ₽
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
