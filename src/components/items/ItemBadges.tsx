import clsx from "clsx";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  type ItemStatus,
  type ItemType,
} from "@/types";

const TYPE_TONES: Record<
  ItemType,
  { icon: IconName; tile: string; label: string }
> = {
  purchase: {
    icon: "bag",
    tile: "bg-shelf-clay-soft text-shelf-clay-ink",
    label: TYPE_LABELS.purchase,
  },
  task: {
    icon: "clipboard",
    tile: "bg-shelf-accent-soft text-shelf-accent",
    label: TYPE_LABELS.task,
  },
  event: {
    icon: "event",
    tile: "bg-shelf-blue-soft text-shelf-blue",
    label: TYPE_LABELS.event,
  },
};

const STATUS_TONES: Record<ItemStatus, string> = {
  new: "bg-shelf-blue-soft text-shelf-blue",
  planned: "bg-shelf-gold-soft text-shelf-gold",
  in_progress: "bg-shelf-accent-soft text-shelf-accent",
  done: "bg-shelf-ok-soft text-shelf-ok",
  archived: "bg-shelf-bg-strong text-shelf-muted",
};

const ICON_SIZES = {
  sm: { tile: "h-9 w-9", icon: "h-4 w-4" },
  md: { tile: "h-11 w-11", icon: "h-[19px] w-[19px]" },
  lg: { tile: "h-14 w-14", icon: "h-6 w-6" },
};

export function ItemTypeIcon({
  type,
  size = "md",
  className,
}: {
  type: ItemType;
  size?: keyof typeof ICON_SIZES;
  className?: string;
}) {
  const tone = TYPE_TONES[type];
  const sizes = ICON_SIZES[size];
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "grid shrink-0 place-items-center rounded-2xl",
        tone.tile,
        sizes.tile,
        className,
      )}
    >
      <Icon name={tone.icon} className={sizes.icon} />
    </span>
  );
}

export function ItemStatusBadge({
  status,
  className,
}: {
  status: ItemStatus;
  className?: string;
}) {
  return (
    <span className={clsx("badge", STATUS_TONES[status], className)}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function itemTypeLabel(type: ItemType): string {
  return TYPE_TONES[type].label;
}
