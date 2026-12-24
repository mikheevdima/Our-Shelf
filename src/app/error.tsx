"use client";

import Link from "next/link";
import { useEffect } from "react";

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
    <div className="flex flex-col items-start gap-3 pt-6">
      <h1 className="text-xl font-bold">Что-то пошло не так</h1>
      <p className="text-sm text-shelf-muted">
        Не удалось загрузить страницу. Попробуйте ещё раз или вернитесь на полку.
      </p>
      <div className="flex gap-2">
        <button type="button" className="btn-primary" onClick={() => reset()}>
          Попробовать снова
        </button>
        <Link href="/" className="btn-secondary">
          На полку
        </Link>
      </div>
    </div>
  );
}
