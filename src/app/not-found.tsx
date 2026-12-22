import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-3 pt-6">
      <h1 className="text-xl font-bold">Не найдено</h1>
      <p className="text-sm text-shelf-muted">
        Такой страницы нет — возможно, дело удалено или ссылка устарела.
      </p>
      <Link href="/" className="text-sm text-shelf-accent underline">
        ← На полку
      </Link>
    </div>
  );
}
