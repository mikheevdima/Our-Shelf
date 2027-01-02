import clsx from "clsx";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";

const TONES = {
  accent: "bg-shelf-accent-soft text-shelf-accent",
  danger: "bg-shelf-danger-soft text-shelf-danger",
  clay: "bg-shelf-clay-soft text-shelf-clay-ink",
  blue: "bg-shelf-blue-soft text-shelf-blue",
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = "accent",
  compact = false,
}: {
  icon: IconName;
  title: string;
  description: ReactNode;
  action?: ReactNode;
  tone?: keyof typeof TONES;
  compact?: boolean;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col items-center rounded-3xl border border-dashed border-shelf-line bg-shelf-card/55 text-center backdrop-blur-sm",
        compact ? "px-5 py-6" : "px-6 py-10",
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "grid place-items-center rounded-2xl",
          compact ? "h-10 w-10" : "h-12 w-12",
          TONES[tone],
        )}
      >
        <Icon name={icon} className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <h3 className="mt-3 font-semibold text-shelf-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-shelf-muted">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
