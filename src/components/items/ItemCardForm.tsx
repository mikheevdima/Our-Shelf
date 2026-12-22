"use client";

import clsx from "clsx";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  closeItemAction,
  deleteItemAction,
  updateItemAction,
} from "@/app/actions";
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
  const [pending, startTransition] = useTransition();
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

  return (
    <div className="flex flex-col gap-4">
      <form
        className="card flex flex-col gap-3"
        action={(fd) => {
          // datetime-local браузер отдаёт без часового пояса — переводим в ISO здесь
          const due = String(fd.get("due_at") ?? "");
          if (due) fd.set("due_at", new Date(due).toISOString());
          run(() => updateItemAction(item.id, fd));
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Название</span>
          <input
            name="title"
            defaultValue={item.title}
            required
            maxLength={200}
            className="input"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Заметка</span>
          <textarea
            name="note"
            defaultValue={item.note ?? ""}
            maxLength={2000}
            rows={3}
            className="input resize-y"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-shelf-muted">Тип</span>
            <select
              name="type"
              value={type}
              onChange={(e) => setType(e.target.value as ItemType)}
              className="input"
            >
              {(Object.keys(TYPE_LABELS) as ItemType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-shelf-muted">Статус</span>
            <select name="status" defaultValue={item.status} className="input">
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

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Ответственный</span>
          <select
            name="assignee_id"
            defaultValue={item.assignee_id ?? ""}
            className="input"
          >
            <option value="">Не назначен</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.display_name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Срок</span>
          <input
            type="datetime-local"
            name="due_at"
            defaultValue={toLocalInput(item.due_at)}
            className="input"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Категория</span>
          <input
            name="category"
            defaultValue={item.category ?? ""}
            maxLength={60}
            placeholder="Например: продукты"
            className="input"
          />
        </label>

        {type === "purchase" && (
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-shelf-muted">Оценка стоимости, ₽</span>
              <input
                type="number"
                name="estimated_cost"
                defaultValue={item.estimated_cost ?? ""}
                min={0}
                step="0.01"
                inputMode="decimal"
                className="input"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-shelf-muted">Фактическая, ₽</span>
              <input
                type="number"
                name="actual_cost"
                defaultValue={item.actual_cost ?? ""}
                min={0}
                step="0.01"
                inputMode="decimal"
                className="input"
              />
            </label>
          </div>
        )}

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-shelf-muted">Оценка времени, мин</span>
          <input
            type="number"
            name="effort_minutes"
            defaultValue={item.effort_minutes ?? ""}
            min={0}
            step={1}
            inputMode="numeric"
            className="input"
          />
        </label>

        {error && <p className="text-sm text-shelf-danger">{error}</p>}

        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
      </form>

      {!isDone &&
        (closing ? (
          <form
            className="card flex flex-col gap-2"
            action={(fd) => {
              const cost = String(fd.get("actual_cost") ?? "");
              run(() => closeItemAction(item.id, cost), () => {
                setClosing(false);
                router.refresh();
              });
            }}
          >
            <p className="text-sm font-medium">Закрыть «{item.title}»?</p>
            {/* Решение о стоимости — по сохранённому типу: сервер проверяет item.type */}
            {item.type === "purchase" && (
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-shelf-muted">
                  Фактическая стоимость, ₽ (необязательно)
                </span>
                <input
                  type="number"
                  name="actual_cost"
                  defaultValue={item.actual_cost ?? ""}
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  className="input"
                  autoFocus
                />
              </label>
            )}
            <div className="flex gap-2">
              <button type="submit" className="btn-primary" disabled={pending}>
                {pending ? "Закрываем…" : "Закрыть"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setClosing(false)}
              >
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="btn-primary w-full"
            disabled={pending}
            onClick={() => {
              if (item.type === "purchase") setClosing(true);
              else run(() => closeItemAction(item.id));
            }}
          >
            Закрыть
          </button>
        ))}

      {isDone && item.completed_at && (
        <p className="text-sm text-shelf-muted">
          Закрыто {new Date(item.completed_at).toLocaleDateString("ru-RU")}
          {item.actual_cost != null && <> · потрачено {item.actual_cost} ₽</>}
        </p>
      )}

      {isOwner &&
        (confirmingDelete ? (
          <div className="card flex flex-col gap-2">
            <p className="text-sm">Удалить дело безвозвратно?</p>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-danger"
                disabled={pending}
                onClick={() =>
                  run(() => deleteItemAction(item.id), () => router.push("/"))
                }
              >
                {pending ? "Удаляем…" : "Да, удалить"}
              </button>
              <button
                type="button"
                className="btn-secondary"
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
              "text-sm text-shelf-danger underline",
              pending && "opacity-50",
            )}
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
          >
            Удалить дело
          </button>
        ))}
    </div>
  );
}
