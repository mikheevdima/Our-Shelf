import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/Brand";
import { Icon, type IconName } from "@/components/ui/Icon";

const POINTS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "circlePlus",
    title: "Добавить за секунды",
    text: "Название — и дело уже на полке.",
  },
  {
    icon: "users",
    title: "Всем всё видно",
    text: "Кто взял, что нужно и когда.",
  },
  {
    icon: "wallet",
    title: "Покупки под контролем",
    text: "Лимиты и расходы по категориям.",
  },
];

/** Общий макет экранов входа, онбординга и сброса пароля. */
export function AuthShell({
  eyebrow = "Семейный помощник",
  title,
  description,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100dvh-2.5rem)] items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
      <section className="relative hidden min-h-[38rem] flex-col overflow-hidden rounded-[2.5rem] bg-shelf-accent-solid p-10 text-white shadow-lift lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-shelf-accent-glow/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-shelf-clay/30 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          fill="none"
          className="pointer-events-none absolute -bottom-20 -right-24 h-[26rem] w-[26rem] text-white/[0.055]"
        >
          <path
            d="M20 100h360M20 200h360M20 300h360"
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M100 55v45M260 155v45M160 255v45"
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative flex items-center gap-3">
          <BrandMark className="h-12 w-12" />
          <div>
            <p className="font-display text-2xl font-semibold leading-none">
              Наша полка
            </p>
            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
              {eyebrow}
            </p>
          </div>
        </div>

        <div className="relative my-auto py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/75">
            Спокойная семейная операционка
          </p>
          <h2 className="mt-4 max-w-lg font-display text-[2.9rem] font-medium leading-[1.08] tracking-[-0.02em] xl:text-[3.35rem]">
            Меньше рутины. Больше времени друг для друга.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75">
            Потребности, дела и покупки семьи — на одной полке. Кто берёт, что
            нужно сделать и сколько это стоит.
          </p>

          <ul className="mt-9 grid gap-2.5">
            {POINTS.map((point) => (
              <li
                key={point.title}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur-sm"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-shelf-gold-light">
                  <Icon name={point.icon} className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {point.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/80">
                    {point.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-md flex-col gap-6 lg:mx-0">
        <div className="flex items-center gap-3 lg:hidden">
          <BrandMark className="h-11 w-11" />
          <div>
            <p className="font-display text-xl font-semibold leading-none text-shelf-ink">
              Наша полка
            </p>
            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-shelf-muted">
              {eyebrow}
            </p>
          </div>
        </div>

        <header>
          <h1 className="font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-shelf-ink sm:text-[2.35rem]">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-shelf-muted sm:text-[15px]">
            {description}
          </p>
        </header>

        {children}

        {footer && <div className="text-center">{footer}</div>}
      </section>
    </div>
  );
}
