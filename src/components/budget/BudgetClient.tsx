"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  deleteBudgetLimitAction,
  setBudgetLimitAction,
} from "@/app/budget/actions";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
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

function formatRub(n: number): string {
  return round2(n).toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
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
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    setMonth(monthKeyOf(new Date()));
  }, []);

  useEffect(() => {
    if (!formOpen) return;
    const timer = window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [formOpen]);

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
      <div
        className="card border-dashed text-sm text-shelf-muted"
        aria-busy="true"
      >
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

  function changeLimit(category: string, amount: number) {
    setFormCategory(category);
    setFormAmount(String(amount));
    setFormOpen(true);
  }

  const isFormVisible = formOpen || categories.length === 0;

  return (
    <div className="flex flex-col gap-5">
      <section className="page-enter-delayed relative overflow-hidden rounded-[2rem] bg-shelf-accent-solid p-5 text-white shadow-lift sm:p-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-shelf-accent-glow/30 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-shelf-clay/25 blur-3xl"
        />

        <div className="relative flex items-center justify-between gap-3">
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
            aria-label="Предыдущий месяц"
            onClick={() => shiftMonth(-1)}
          >
            <Icon name="chevronLeft" className="h-4 w-4" />
          </button>

          <div className="min-w-0 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
              Бюджет месяца
            </p>
            <p className="mt-1 truncate font-display text-xl font-medium capitalize sm:text-2xl">
              {monthLabel}
            </p>
            {!isCurrent ? (
              <button
                type="button"
                className="mt-1 text-[11px] font-semibold text-white/75 underline decoration-white/30 underline-offset-4 transition hover:text-white"
                onClick={() => setMonth(monthKeyOf(new Date()))}
              >
                Текущий месяц
              </button>
            ) : (
              <p className="mt-1 text-[11px] text-white/75">Текущий месяц</p>
            )}
          </div>

          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
            aria-label="Следующий месяц"
            onClick={() => shiftMonth(1)}
          >
            <Icon name="chevronRight" className="h-4 w-4" />
          </button>
        </div>

        <div className="relative mt-7">
          <p className="text-xs text-white/80">Потрачено за месяц</p>
          <p
            className="mt-1 font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl"
            aria-label={`Потрачено за месяц: ${totalSpent} ₽`}
          >
            {formatRub(totalSpent)}{" "}
            <span className="text-2xl text-white/70 sm:text-3xl">₽</span>
          </p>
          <p className="mt-3 text-xs text-white/75">
            Закрытых покупок: {monthPurchases.length}
          </p>
        </div>
      </section>

      <section>
        <SectionHeading
          count={categories.length}
          action={
            categories.length > 0 ? (
              <button
                type="button"
                onClick={() => setFormOpen((value) => !value)}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-shelf-line bg-shelf-card/70 px-3 text-[11px] font-semibold text-shelf-accent transition hover:border-shelf-accent/20 hover:bg-shelf-card"
              >
                <Icon
                  name={formOpen ? "x" : "plus"}
                  className="h-3.5 w-3.5"
                />
                {formOpen ? "Скрыть" : "Добавить лимит"}
              </button>
            ) : undefined
          }
        >
          Категории и лимиты
        </SectionHeading>

        {categories.length === 0 ? (
          <EmptyState
            compact
            icon="wallet"
            title="В этом месяце пока нет лимитов и трат"
            description="Заполните форму ниже или закройте покупку с категорией и фактической стоимостью."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {categories.map((cat) => {
              const spent = round2(spentByCategory.get(cat) ?? 0);
              const limitRow = limitByCategory.get(cat);
              const limit = limitRow ? round2(limitRow.limit_amount) : undefined;
              const over = limit != null && spent > limit;
              const percent =
                limit != null && limit > 0
                  ? Math.min((spent / limit) * 100, 100)
                  : 0;
              const remaining =
                limit != null ? round2(Math.max(limit - spent, 0)) : null;
              const isNoCategory = cat === NO_CATEGORY;

              return (
                <li
                  key={cat}
                  className={clsx(
                    "rounded-3xl border p-4 shadow-soft sm:p-5",
                    over
                      ? "border-shelf-danger/25 bg-shelf-danger-soft/30"
                      : "border-shelf-line/70 bg-shelf-card",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={clsx(
                        "grid h-11 w-11 shrink-0 place-items-center rounded-2xl font-display text-lg font-semibold",
                        over
                          ? "bg-shelf-danger-soft text-shelf-danger"
                          : "bg-shelf-bg-strong/70 text-shelf-ink",
                      )}
                    >
                      {isNoCategory ? (
                        <Icon name="tag" className="h-4 w-4" />
                      ) : (
                        cat.trim().charAt(0).toUpperCase() || "•"
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                        <span className="min-w-0 break-words text-[15px] font-semibold text-shelf-ink">
                          {cat}
                        </span>
                        {over ? (
                          <span className="badge bg-shelf-danger-solid text-shelf-on-solid">
                            Превышение
                          </span>
                        ) : limit != null ? (
                          <span className="text-[11px] font-medium text-shelf-muted">
                            Осталось {formatRub(remaining ?? 0)} ₽
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-shelf-muted">
                        Потрачено{" "}
                        <span
                          className={clsx(
                            "font-semibold",
                            over ? "text-shelf-danger" : "text-shelf-ink",
                          )}
                        >
                          {formatRub(spent)} ₽
                        </span>
                        {limit != null ? (
                          <> из {formatRub(limit)} ₽</>
                        ) : (
                          <> · лимит не задан</>
                        )}
                      </p>
                    </div>
                  </div>

                  {limit != null && limit > 0 && (
                    <div className="mt-4">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-shelf-bg-strong/80">
                        <div
                          className={clsx(
                            "h-full rounded-full transition-[width] duration-500",
                            over
                              ? "bg-shelf-danger"
                              : "bg-gradient-to-r from-shelf-accent-solid to-shelf-accent-grad",
                          )}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold text-shelf-muted">
                        <span>{Math.round(percent)}% лимита</span>
                        {over && (
                          <span className="text-shelf-danger">
                            Перерасход {formatRub(spent - (limit ?? 0))} ₽
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {limitRow && (
                    <div className="mt-3 flex items-center gap-1 border-t border-shelf-line/60 pt-3">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-shelf-accent transition hover:bg-shelf-accent-soft disabled:opacity-50"
                        disabled={pending}
                        onClick={() => changeLimit(cat, limit ?? 0)}
                      >
                        <Icon name="edit" className="h-3.5 w-3.5" />
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-shelf-danger transition hover:bg-shelf-danger-soft disabled:opacity-50"
                        disabled={pending}
                        onClick={() => removeLimit(limitRow.id, cat)}
                      >
                        <Icon name="trash" className="h-3.5 w-3.5" />
                        Удалить
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {isFormVisible && (
        <form
          ref={formRef}
          className="card flex scroll-mt-24 flex-col gap-4"
          action={(fd) =>
            run(() => setBudgetLimitAction(fd), () => {
              setFormCategory("");
              setFormAmount("");
              setFormOpen(false);
            })
          }
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-shelf-accent-soft text-shelf-accent">
                <Icon name="coins" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-shelf-ink">
                  Лимит на месяц
                </h2>
                <p className="mt-0.5 text-xs capitalize text-shelf-muted">
                  {monthLabel}
                </p>
              </div>
            </div>
            {categories.length > 0 && (
              <button
                type="button"
                aria-label="Скрыть форму лимита"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-shelf-muted transition hover:bg-shelf-bg-strong hover:text-shelf-ink"
                onClick={() => setFormOpen(false)}
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            )}
          </div>

          <input type="hidden" name="month" value={monthDateKey} />

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="field-label">Категория</span>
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

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="field-label">Сумма, ₽</span>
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
          </div>

          {error && (
            <p className="flex items-start gap-2 rounded-2xl bg-shelf-danger-soft px-3.5 py-3 text-sm text-shelf-danger">
              <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary h-12 w-full sm:w-auto sm:self-end sm:px-6"
            disabled={pending}
          >
            {pending ? "Сохраняем…" : "Сохранить лимит"}
          </button>
        </form>
      )}

      <section>
        <SectionHeading count={monthPurchases.length}>
          Закрытые покупки за месяц
        </SectionHeading>

        {monthPurchases.length === 0 ? (
          <EmptyState
            compact
            icon="receipt"
            tone="clay"
            title="Закрытых покупок пока нет"
            description="Закрытые покупки с фактической стоимостью появятся здесь."
          />
        ) : (
          <ul className="overflow-hidden rounded-3xl border border-shelf-line/70 bg-shelf-card shadow-card">
            {monthPurchases.map((p) => (
              <li
                key={p.id}
                className="border-b border-shelf-line/60 last:border-0"
              >
                <Link
                  href={`/items/${p.id}`}
                  className="group flex items-center gap-3 px-4 py-3.5 transition hover:bg-shelf-bg/60 sm:px-5"
                >
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-shelf-clay-soft text-shelf-clay-ink"
                  >
                    <Icon name="bag" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-shelf-ink">
                      {p.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-shelf-muted">
                      {p.category ?? NO_CATEGORY} ·{" "}
                      {memberNames(p.assignee_ids)} · закрыто{" "}
                      {new Date(p.completed_at!).toLocaleDateString("ru-RU")}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-shelf-ink">
                    {formatRub(p.actual_cost ?? 0)} ₽
                  </span>
                  <Icon
                    name="chevronRight"
                    className="hidden h-4 w-4 shrink-0 text-shelf-muted/40 transition group-hover:translate-x-0.5 group-hover:text-shelf-accent sm:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
