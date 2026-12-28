import clsx from "clsx";
import type { ReactNode } from "react";

const DOT_TONES = {
  default: "bg-shelf-muted/45",
  accent: "bg-shelf-accent",
  danger: "bg-shelf-danger",
  blue: "bg-shelf-blue",
  clay: "bg-shelf-clay",
};

export function SectionHeading({
  children,
  count,
  tone = "default",
  action,
}: {
  children: ReactNode;
  count?: number;
  tone?: keyof typeof DOT_TONES;
  action?: ReactNode;
}) {
  return (
    <div className="mb-2.5 flex items-center gap-2 px-1">
      <span
        aria-hidden="true"
        className={clsx("h-2 w-2 shrink-0 rounded-full", DOT_TONES[tone])}
      />
      <h2
        className={clsx(
          "min-w-0 text-[13px] font-bold tracking-[0.01em]",
          tone === "danger" ? "text-shelf-danger" : "text-shelf-ink",
        )}
      >
        {children}
      </h2>
      {count != null && (
        <span className="rounded-full bg-shelf-bg-strong/80 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-shelf-muted">
          {count}
        </span>
      )}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}
