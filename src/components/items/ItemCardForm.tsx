"use client";

import clsx from "clsx";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  closeItemAction,
  deleteItemAction,
  updateItemAction,
} from "@/app/actions";
import { Avatar } from "@/components/ui/Avatar";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  type FamilyMember,
  type Item,
  type ItemStatus,
  type ItemType,
} from "@/types";

/** ISO-строка → значение для input[type=datetime-local] в часовом поясе пользователя. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function SectionTitle({
  icon,
  title,
  hint,
}: {
  icon: IconName;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-shelf-accent-soft text-shelf-accent">
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <h2 className="font-display text-xl font-semibold text-shelf-ink">
          {title}
        </h2>
        {hint && (
          <p className="mt-0.5 text-xs leading-relaxed text-shelf-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-shelf-danger-soft px-3.5 py-3 text-sm text-shelf-danger">
      <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
      {children}
    </p>
  );
}

/** Карточка дела: редактирование полей, назначение, смена статуса, закрытие. */
export function ItemCardForm({
  item,
  members,
  isOwner,
}: {
  item: Item;
  members: FamilyMember[];
  isOwner: boolean;
}) {
  const [type, setType] = useState<ItemType>(item.type);
  const [error, setError] = useState<string | null>(null);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [closePending, startCloseTransition] = useTransition();
  const [closing, setClosing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const router = useRouter();

  const isDone = item.status === "done";

  function run(fn: () => Promise<{ error?: string }>, onOk?: () => void) {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (res.error) setError(res.error);
      else if (onOk) onOk();
      else router.refresh();
    });
  }

  function runClose(fn: () => Promise<{ error?: string }>) {
    setCloseError(null);
    startCloseTransition(async () => {
      const res = await fn();
      if (res.error) setCloseError(res.error);
      else {
        setClosing(false);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <form
        className="flex flex-col gap-4 sm:gap-5"
        action={(fd) => {
          // datetime-local браузер отдаёт без часового пояса — переводим в ISO здесь
          const due = String(fd.get("due_at") ?? "");
          if (due) fd.set("due_at", new Date(due).toISOString());
          run(() => updateItemAction(item.id, fd));
        }}
      >
        <section className="card flex flex-col gap-4">
          <SectionTitle icon="note" title="Основное" />
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="field-label">Название</span>
            <input
              name="title"
              defaultValue={item.title}
              required
              maxLength={200}
              className="input font-semibold"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="field-label">Заметка</span>
            <textarea
              name="note"
              defaultValue={item.note ?? ""}
              maxLength={2000}
              rows={3}
              placeholder="Что важно помнить об этом деле?"
              className="input min-h-[6.5rem] resize-y leading-relaxed"
            />
          </label>
        </section>

        <section className="card flex flex-col gap-4">
          <SectionTitle
            icon="sliders"
            title="Параметры"
            hint="Тип, статус, срочность, срок и стоимость."
          />

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="field-label">Тип</span>
              <select
                name="type"
                value={type}
                onChange={(e) => setType(e.target.value as ItemType)}
                className="input h-12 px-3"
              >
                {(Object.keys(TYPE_LABELS) as ItemType[]).map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="field-label">Статус</span>
              <select
                name="status"
                defaultValue={item.status}
                className="input h-12 px-3"
              >
                {/* Архив не предлагаем: на полке архив скрыт и просмотра архива в MVP нет.
                    Для уже архивного дела (прямая ссылка) опция остаётся, чтобы его можно было вернуть. */}
                {(Object.keys(STATUS_LABELS) as ItemStatus[])
                  .filter((s) => s !== "archived" || item.status === "archived")
                  .map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-shelf-line/70 bg-shelf-bg/45 p-3.5 sm:p-4">
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-shelf-danger-soft text-shelf-danger"
              >
                <Icon name="alertCircle" className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <label
                  htmlFor="item-is-urgent"
                  className="block cursor-pointer text-sm font-semibold text-shelf-ink"
                >
                  Срочное дело
                </label>
                <p
                  id="item-is-urgent-hint"
                  className="mt-0.5 text-xs leading-relaxed text-shelf-muted"
                >
                  Закрепить в блоке «Срочно» над остальными делами на «Полке»
                  и «Сегодня».
                </p>
              </div>
            </div>
            <label
              htmlFor="item-is-urgent"
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center"
            >
              <input
                type="hidden"
                name="is_urgent_present"
                value="1"
              />
              <input
                id="item-is-urgent"
                type="checkbox"
                name="is_urgent"
                defaultChecked={item.is_urgent}
                aria-describedby="item-is-urgent-hint"
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="h-6 w-11 rounded-full border border-shelf-control bg-shelf-bg-strong transition peer-checked:border-shelf-danger-solid peer-checked:bg-shelf-danger-solid peer-focus-visible:ring-4 peer-focus-visible:ring-shelf-danger/25 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-shelf-card"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-shelf-muted shadow-soft transition peer-checked:translate-x-5 peer-checked:bg-shelf-on-solid"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="field-label">Срок</span>
              <input
                type="datetime-local"
                name="due_at"
                defaultValue={toLocalInput(item.due_at)}
                className="input h-12"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="field-label">Категория</span>
              <input
                name="category"
                defaultValue={item.category ?? ""}
                maxLength={60}
                placeholder="Например: продукты"
                className="input h-12"
              />
            </label>
          </div>

          {type === "purchase" && (
            <div className="rounded-2xl border border-shelf-line/70 bg-shelf-bg/45 p-3.5 sm:p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-shelf-muted">
                <Icon name="coins" className="h-3.5 w-3.5" />
                Стоимость покупки
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="field-label">Оценка, ₽</span>
                  <input
                    type="number"
                    name="estimated_cost"
                    aria-label="Оценка стоимости, ₽"
                    defaultValue={item.estimated_cost ?? ""}
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    className="input h-12"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="field-label">Фактическая, ₽</span>
                  <input
                    type="number"
                    name="actual_cost"
                    aria-label="Фактическая стоимость, ₽"
                    defaultValue={item.actual_cost ?? ""}
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    className="input h-12"
                  />
                </label>
              </div>
            </div>
          )}
        </section>

        <fieldset className="card flex flex-col gap-4">
          <legend className="sr-only">Ответственные</legend>
          <SectionTitle
            icon="users"
            title="Ответственные"
            hint="Можно выбрать нескольких."
          />
          <input type="hidden" name="assignees_present" value="1" />
          {members.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {members.map((m) => (
                <label key={m.user_id} className="relative cursor-pointer">
                  <input
                    type="checkbox"
                    name="assignee_ids"
                    value={m.user_id}
                    defaultChecked={item.assignee_ids.includes(m.user_id)}
                    className="peer sr-only"
                  />
                  <span className="flex items-center gap-2 rounded-full border border-shelf-line bg-shelf-card py-1.5 pl-1.5 pr-8 text-sm font-medium text-shelf-ink transition hover:border-shelf-accent/30 peer-checked:border-shelf-accent peer-checked:bg-shelf-accent-soft peer-checked:text-shelf-accent peer-focus-visible:ring-4 peer-focus-visible:ring-shelf-accent/20">
                    <Avatar
                      name={m.display_name}
                      userId={m.user_id}
                      size="xs"
                    />
                    <span className="max-w-[8rem] truncate">
                      {m.display_name}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-1/2 grid h-4 w-4 -translate-y-1/2 place-items-center rounded-full bg-shelf-accent-solid text-shelf-on-solid opacity-0 transition peer-checked:opacity-100"
                  >
                    <Icon
                      name="check"
                      className="h-2.5 w-2.5"
                      strokeWidth={2.6}
                    />
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-shelf-muted">
              В семье пока нет других участников.
            </p>
          )}
        </fieldset>

        {error && <ErrorMessage>{error}</ErrorMessage>}

        <button
          type="submit"
          className="btn-primary h-12 w-full sm:w-auto sm:self-end sm:px-8"
          disabled={pending || closePending}
        >
          <Icon name="check" className="h-4 w-4" />
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
      </form>

      {!isDone &&
        (closing ? (
          <form
            className="flex flex-col gap-4 rounded-[2rem] border border-shelf-accent/15 bg-shelf-accent-soft p-5 sm:p-6"
            action={(fd) => {
              if (closePending || pending) return;
              runClose(() => closeItemAction(item.id, fd));
            }}
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-shelf-card text-shelf-accent shadow-soft">
                <Icon name="checkCircle" className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="break-words font-display text-xl font-semibold text-shelf-ink">
                  Закрыть «{item.title}»?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-shelf-muted">
                  Дело останется в истории семьи.
                </p>
              </div>
            </div>

            {/* Решение о стоимости — по сохранённому типу: сервер проверяет item.type */}
            {item.type === "purchase" && (
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="field-label">
                  Фактическая стоимость, ₽ (необязательно)
                </span>
                <input
                  type="number"
                  name="actual_cost"
                  defaultValue={item.actual_cost ?? ""}
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  className="input h-12"
                  autoFocus
                />
              </label>
            )}

            {closeError && <ErrorMessage>{closeError}</ErrorMessage>}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="btn-primary h-11 px-6"
                disabled={closePending || pending}
              >
                {closePending ? "Закрываем…" : "Закрыть"}
              </button>
              <button
                type="button"
                className="btn-secondary h-11 px-5"
                disabled={closePending}
                onClick={() => {
                  setClosing(false);
                  setCloseError(null);
                }}
              >
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <section className="relative overflow-hidden rounded-[2rem] bg-shelf-accent-solid p-5 text-white shadow-lift sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-shelf-accent-glow/30 blur-3xl"
            />
            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                Завершение
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-medium">
                Дело сделано?
              </h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/80">
                Закройте его — оно останется в истории семьи.
              </p>
            </div>
            <button
              type="button"
              className="relative mt-4 inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-shelf-on-accent px-6 text-sm font-bold text-shelf-accent-solid shadow-[0_14px_28px_-16px_rgba(0,0,0,0.55)] transition hover:bg-shelf-on-accent/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 sm:mt-0 sm:w-auto"
              disabled={pending || closePending}
              onClick={() => {
                setCloseError(null);
                if (item.type === "purchase") setClosing(true);
                else run(() => closeItemAction(item.id));
              }}
            >
              <Icon name="check" className="h-4 w-4" />
              Закрыть
            </button>
          </section>
        ))}

      {isDone && item.completed_at && (
        <div className="flex items-start gap-3 rounded-3xl border border-shelf-ok/15 bg-shelf-ok-soft/70 p-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-shelf-card text-shelf-ok shadow-soft">
            <Icon name="checkCircle" className="h-4 w-4" />
          </span>
          <p className="text-sm leading-relaxed text-shelf-ink">
            Закрыто {new Date(item.completed_at).toLocaleDateString("ru-RU")}
            {item.actual_cost != null && (
              <> · потрачено {item.actual_cost} ₽</>
            )}
          </p>
        </div>
      )}

      {isOwner &&
        (confirmingDelete ? (
          <div className="flex flex-col gap-4 rounded-[1.75rem] border border-shelf-danger/20 bg-shelf-danger-soft p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-shelf-card text-shelf-danger shadow-soft">
                <Icon name="trash" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-shelf-ink">
                  Удалить дело безвозвратно?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-shelf-muted">
                  Восстановить его будет нельзя.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-danger h-11 px-5"
                disabled={pending || closePending}
                onClick={() =>
                  run(() => deleteItemAction(item.id), () => router.push("/"))
                }
              >
                {pending ? "Удаляем…" : "Да, удалить"}
              </button>
              <button
                type="button"
                className="btn-secondary h-11 px-5"
                onClick={() => setConfirmingDelete(false)}
              >
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={clsx(
              "inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-transparent text-sm font-semibold text-shelf-danger transition hover:border-shelf-danger/15 hover:bg-shelf-danger-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-shelf-danger/15 disabled:opacity-50",
              (pending || closePending) && "opacity-50",
            )}
            disabled={pending || closePending}
            onClick={() => setConfirmingDelete(true)}
          >
            <Icon name="trash" className="h-4 w-4" />
            Удалить дело
          </button>
        ))}
    </div>
  );
}
