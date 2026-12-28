import Link from "next/link";
import { BrandMark } from "@/components/ui/Brand";
import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="card flex w-full max-w-md flex-col items-center px-6 py-10 text-center sm:px-10">
        <BrandMark className="h-12 w-12" />
        <p className="eyebrow mt-5">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-shelf-ink">
          Страница не нашлась
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-shelf-muted">
          Такой страницы нет — возможно, дело удалено или ссылка устарела.
        </p>
        <Link href="/" className="btn-primary mt-6">
          <Icon name="arrowLeft" className="h-4 w-4" />
          На полку
        </Link>
      </div>
    </div>
  );
}
