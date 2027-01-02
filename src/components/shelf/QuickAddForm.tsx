"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { quickAddItemAction } from "@/app/actions";
import { Icon } from "@/components/ui/Icon";

/** Быстрое добавление «Что нужно?»: только название, остальное по умолчанию. */
export function QuickAddForm() {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      className="page-enter relative overflow-hidden rounded-[2rem] border border-white/10 bg-shelf-accent-solid p-5 text-white shadow-lift sm:p-7"
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await quickAddItemAction(fd);
          if (res.error) setError(res.error);
          else {
            setTitle("");
            router.refresh();
          }
        });
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-shelf-accent-glow/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-shelf-clay/25 blur-3xl"
      />

      <div className="relative flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
              Быстрое добавление
            </p>
            <h2 className="mt-1.5 font-display text-[1.7rem] font-medium leading-tight sm:text-3xl">
              Новое на полке
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/80 sm:inline-flex">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            Остальное — в карточке
          </span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Что нужно?</span>
            <Icon
              name="plus"
              className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white/70"
            />
            <input
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Что нужно?"
              maxLength={200}
              required
              aria-label="Название нового дела"
              className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.08] pl-11 pr-4 text-[15px] text-white outline-none transition placeholder:text-white/80 focus:border-white/30 focus:bg-white/[0.12] focus:ring-4 focus:ring-white/10 sm:h-[3.25rem]"
            />
          </label>
          <button
            type="submit"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-shelf-on-accent px-5 text-sm font-bold text-shelf-accent-solid shadow-[0_14px_28px_-16px_rgba(0,0,0,0.55)] transition hover:bg-shelf-on-accent/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 sm:h-[3.25rem] sm:px-6"
            disabled={pending}
          >
            {pending ? "Добавляем…" : "Добавить"}
            {!pending && <Icon name="arrowRight" className="h-4 w-4" />}
          </button>
        </div>

        {error && (
          <p className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/10 px-3.5 py-2.5 text-sm text-shelf-danger-light">
            <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
