"use client";

import { useState, useTransition } from "react";
import {
  createFamilyAction,
  joinFamilyAction,
} from "@/app/onboarding/actions";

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
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("create");
            setError(null);
          }}
          className={mode === "create" ? "btn-primary" : "btn-secondary"}
        >
          Создать семью
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("join");
            setError(null);
          }}
          className={mode === "join" ? "btn-primary" : "btn-secondary"}
        >
          Вступить по коду
        </button>
      </div>

      <form
        action={submit(mode === "create" ? createFamilyAction : joinFamilyAction)}
        className="card flex flex-col gap-3"
      >
        {mode === "create" ? (
          <label className="flex flex-col gap-1 text-sm">
            Название семьи
            <input name="family_name" required placeholder="Ивановы" className="input" />
          </label>
        ) : (
          <label className="flex flex-col gap-1 text-sm">
            Код приглашения
            <input
              name="invite_code"
              required
              placeholder="ABC123"
              className="input uppercase"
            />
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm">
          Ваше имя
          <input name="display_name" required placeholder="Папа, Мама,…" className="input" />
        </label>

        {error && <p className="text-sm text-shelf-danger">{error}</p>}

        <button type="submit" className="btn-primary" disabled={pending}>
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
