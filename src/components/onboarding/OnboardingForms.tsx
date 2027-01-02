"use client";

import { useState, useTransition } from "react";
import clsx from "clsx";
import {
  createFamilyAction,
  joinFamilyAction,
} from "@/app/onboarding/actions";
import { Icon } from "@/components/ui/Icon";

type Mode = "create" | "join";

export function OnboardingForms() {
  const [mode, setMode] = useState<Mode>("create");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function submit(action: (fd: FormData) => Promise<{ error?: string }>) {
    return (formData: FormData) => {
      setError(null);
      startTransition(async () => {
        const result = await action(formData);
        if (result?.error) setError(result.error);
      });
    };
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-shelf-bg-strong/70 p-1">
        {(["create", "join"] as const).map((nextMode) => (
          <button
            key={nextMode}
            type="button"
            aria-pressed={mode === nextMode}
            onClick={() => {
              setMode(nextMode);
              setError(null);
            }}
            className={clsx(
              "rounded-xl px-3 py-2.5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-shelf-accent/20",
              mode === nextMode
                ? "bg-shelf-card text-shelf-ink shadow-soft"
                : "text-shelf-muted hover:text-shelf-ink",
            )}
          >
            {nextMode === "create" ? "Создать семью" : "Вступить по коду"}
          </button>
        ))}
      </div>

      <form
        action={submit(mode === "create" ? createFamilyAction : joinFamilyAction)}
        className="card flex flex-col gap-4"
      >
        {mode === "create" ? (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="field-label">Название семьи</span>
            <input
              name="family_name"
              required
              placeholder="Ивановы"
              className="input"
            />
          </label>
        ) : (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="field-label">Код приглашения</span>
            <div className="relative">
              <Icon
                name="tag"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-shelf-muted/60"
              />
              <input
                name="invite_code"
                required
                placeholder="ABC123"
                className="input pl-11 uppercase tracking-[0.16em]"
              />
            </div>
            <span className="text-xs leading-relaxed text-shelf-muted">
              Код приглашения можно найти в разделе «Семья».
            </span>
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="field-label">Ваше имя</span>
          <input
            name="display_name"
            required
            placeholder="Папа, Мама,…"
            className="input"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-shelf-danger-soft px-3.5 py-3 text-sm leading-relaxed text-shelf-danger"
          >
            <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary h-12 w-full"
          disabled={pending}
        >
          {pending
            ? "Сохраняем…"
            : mode === "create"
              ? "Создать семью"
              : "Вступить"}
        </button>
      </form>
    </div>
  );
}
