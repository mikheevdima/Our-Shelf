"use client";

import clsx from "clsx";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  leaveFamilyAction,
  removeMemberAction,
  renameFamilyAction,
  rotateInviteCodeAction,
} from "@/app/family/actions";

/** Копирование кода приглашения в буфер обмена. */
export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // буфер недоступен (http) — пользователь скопирует вручную
    }
  }

  return (
    <button type="button" onClick={copy} className="btn-secondary text-xs">
      {copied ? "Скопировано ✓" : "Копировать"}
    </button>
  );
}

/** Новый код приглашения (владелец). */
export function RotateCodeButton() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="mt-2 flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        className="btn-secondary text-xs"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const res = await rotateInviteCodeAction();
            if (res.error) setError(res.error);
            else router.refresh();
          });
        }}
      >
        {pending ? "Обновляем…" : "Новый код"}
      </button>
      {error && <span className="text-xs text-shelf-danger">{error}</span>}
    </div>
  );
}

/** Удалить участника (владелец). */
export function RemoveMemberButton({
  userId,
  name,
}: {
  userId: string;
  name: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  if (!confirming) {
    return (
      <button
        type="button"
        className="text-xs text-shelf-danger underline"
        onClick={() => setConfirming(true)}
      >
        Удалить
      </button>
    );
  }

  return (
    <span className="flex items-center gap-1 text-xs">
      {error ? (
        <span className="text-shelf-danger">{error}</span>
      ) : (
        <>
          <span className="text-shelf-muted">Удалить {name}?</span>
          <button
            type="button"
            disabled={pending}
            className={clsx("text-shelf-danger underline", pending && "opacity-50")}
            onClick={() => {
              setError(null);
              startTransition(async () => {
                const res = await removeMemberAction(userId);
                if (res.error) setError(res.error);
                else router.refresh();
              });
            }}
          >
            {pending ? "…" : "Да"}
          </button>
          <button
            type="button"
            className="text-shelf-muted underline"
            onClick={() => setConfirming(false)}
          >
            Нет
          </button>
        </>
      )}
    </span>
  );
}

/** Переименование семьи (владелец). */
export function RenameFamilyForm({ currentName }: { currentName: string }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (!editing) {
    return (
      <button
        type="button"
        className="text-xs text-shelf-accent underline"
        onClick={() => setEditing(true)}
      >
        Переименовать
      </button>
    );
  }

  return (
    <form
      className="mt-2 flex flex-col gap-2"
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await renameFamilyAction(fd);
          if (res.error) setError(res.error);
          else {
            setEditing(false);
            router.refresh();
          }
        });
      }}
    >
      <input
        name="family_name"
        defaultValue={currentName}
        required
        maxLength={60}
        className="input"
        aria-label="Новое название семьи"
      />
      {error && <p className="text-sm text-shelf-danger">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary text-xs" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
        <button
          type="button"
          className="btn-secondary text-xs"
          onClick={() => setEditing(false)}
        >
          Отмена
        </button>
      </div>
    </form>
  );
}

/** Выйти из семьи (участник; владелец-одиночка тем самым удаляет семью). */
export function LeaveFamilyButton() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn-danger w-full"
        onClick={() => setConfirming(true)}
      >
        Выйти из семьи
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm">
        Точно выйти из семьи? Общие дела и бюджет станут недоступны.
      </p>
      {error && <p className="text-sm text-shelf-danger">{error}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          className="btn-danger"
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const res = await leaveFamilyAction();
              if (res.error) setError(res.error);
              else router.push("/onboarding");
            });
          }}
        >
          {pending ? "Выходим…" : "Да, выйти"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setConfirming(false)}
        >
          Отмена
        </button>
      </div>
    </div>
  );
}
