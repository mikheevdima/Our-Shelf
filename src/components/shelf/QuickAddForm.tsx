"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { quickAddItemAction } from "@/app/actions";

/** Быстрое добавление «Что нужно?»: только название, остальное по умолчанию. */
export function QuickAddForm() {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      className="card flex flex-col gap-2"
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
      <div className="flex gap-2">
        <input
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Что нужно?"
          maxLength={200}
          required
          className="input"
          aria-label="Название нового дела"
        />
        <button type="submit" className="btn-primary shrink-0" disabled={pending}>
          {pending ? "…" : "Добавить"}
        </button>
      </div>
      {error && <p className="text-sm text-shelf-danger">{error}</p>}
    </form>
  );
}
