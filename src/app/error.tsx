"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/ui/Icon";

/** Boundary сегмента app: ошибка загрузки страницы с возможностью повторить. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="card flex w-full max-w-md flex-col items-center px-6 py-10 text-center sm:px-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-shelf-danger-soft text-shelf-danger">
          <Icon name="alertCircle" className="h-5 w-5" />
        </span>
        <p className="eyebrow mt-5">Что-то пошло не так</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-shelf-ink">
          Не удалось загрузить страницу
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-shelf-muted">
          Попробуйте ещё раз — обычно помогает. Если нет, вернитесь на полку.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn-primary h-11"
            onClick={() => reset()}
          >
            <Icon name="sparkles" className="h-4 w-4" />
            Попробовать снова
          </button>
          <Link href="/" className="btn-secondary h-11">
            На полку
          </Link>
        </div>
      </div>
    </div>
  );
}
