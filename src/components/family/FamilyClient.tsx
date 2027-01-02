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
import { Icon } from "@/components/ui/Icon";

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
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-shelf-on-accent px-4 text-xs font-bold text-shelf-accent-solid shadow-[0_12px_24px_-16px_rgba(0,0,0,0.5)] transition hover:bg-shelf-on-accent/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20 active:scale-[0.98]"
    >
      {copied ? (
        "Скопировано ✓"
      ) : (
        <>
          <Icon name="copy" className="h-4 w-4" />
          Копировать
        </>
      )}
    </button>
  );
}

/** Новый код приглашения (владелец). */
export function RotateCodeButton() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-[11px] font-semibold text-white/85 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const res = await rotateInviteCodeAction();
            if (res.error) setError(res.error);
            else router.refresh();
          });
        }}
      >
        <Icon name="sparkles" className="h-3.5 w-3.5" />
        {pending ? "Обновляем…" : "Новый код"}
      </button>
      {error && (
        <span className="text-[11px] text-shelf-danger-light">{error}</span>
      )}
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
        className="inline-flex h-8 shrink-0 items-center rounded-full px-2.5 text-[11px] font-semibold text-shelf-danger transition hover:bg-shelf-danger-soft"
        onClick={() => setConfirming(true)}
      >
        Удалить
      </button>
    );
  }

  return (
    <span className="flex flex-wrap items-center justify-end gap-1.5 text-[11px]">
      {error ? (
        <span className="text-shelf-danger">{error}</span>
      ) : (
        <>
          <span className="text-shelf-muted">Удалить {name}?</span>
          <button
            type="button"
            disabled={pending}
            className={clsx(
              "rounded-full bg-shelf-danger-solid px-2.5 py-1 font-semibold text-shelf-on-solid transition hover:bg-shelf-danger-strong",
              pending && "opacity-50",
            )}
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
            className="rounded-full px-2.5 py-1 font-semibold text-shelf-muted transition hover:bg-shelf-bg-strong"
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
        className="btn-secondary h-10 text-xs"
        onClick={() => setEditing(true)}
      >
        <Icon name="edit" className="h-3.5 w-3.5" />
        Переименовать
      </button>
    );
  }

  return (
    <form
      className="flex w-full flex-col gap-2.5 rounded-[1.5rem] border border-shelf-line bg-shelf-card p-3 shadow-soft sm:w-80"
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
        className="input h-11"
        aria-label="Новое название семьи"
      />
      {error && <p className="text-xs text-shelf-danger">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary h-9 flex-1 text-xs" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
        <button
          type="button"
          className="btn-secondary h-9 flex-1 text-xs"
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
        className="btn-danger h-11 w-full sm:w-auto sm:px-5"
        onClick={() => setConfirming(true)}
      >
        <Icon name="logout" className="h-4 w-4" />
        Выйти из семьи
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-shelf-ink">
        Точно выйти из семьи? Общие дела и бюджет станут недоступны.
      </p>
      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-shelf-card/70 px-3 py-2 text-xs text-shelf-danger">
          <Icon name="alertCircle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          className="btn-danger h-10 text-xs"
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
          className="btn-secondary h-10 text-xs"
          onClick={() => setConfirming(false)}
        >
          Отмена
        </button>
      </div>
    </div>
  );
}
