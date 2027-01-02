import clsx from "clsx";

/** Фирменный знак «Наша полка»: три полки и тёплая точка-акцент. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[1.3rem] bg-shelf-accent-solid text-shelf-on-solid shadow-soft",
        className ?? "h-11 w-11",
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="h-[64%] w-[64%]"
      >
        <path
          d="M5 8.5h22M5 16h22M5 23.5h22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M10 5.5v3M19 13v3M13 20.5v3"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-shelf-clay" />
    </span>
  );
}
