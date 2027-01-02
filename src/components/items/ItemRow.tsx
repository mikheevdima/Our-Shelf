import Link from "next/link";
import clsx from "clsx";
import {
  ItemStatusBadge,
  ItemTypeIcon,
  itemTypeLabel,
} from "@/components/items/ItemBadges";
import { Icon } from "@/components/ui/Icon";
import { formatDue } from "@/lib/dates";
import type { FamilyMember, Item } from "@/types";

/** Строка дела в списках «Полки» и «Сегодня»: ссылка на карточку. */
export function ItemRow({
  item,
  members,
  danger = false,
  withTime = false,
}: {
  item: Item;
  members: FamilyMember[];
  danger?: boolean;
  withTime?: boolean;
}) {
  const assigneeNames =
    item.assignee_ids
      .map((id) => members.find((m) => m.user_id === id)?.display_name)
      .filter(Boolean)
      .join(", ") || "Без ответственного";

  return (
    <Link
      href={`/items/${item.id}`}
      className={clsx(
        "surface-link group flex gap-3 rounded-[1.5rem] border bg-shelf-card p-4 shadow-soft hover:-translate-y-0.5 hover:border-shelf-accent/20 hover:shadow-lift",
        danger ? "border-shelf-danger/25" : "border-shelf-line/70",
        item.is_urgent &&
          "border-l-[3px] border-l-shelf-danger hover:border-l-shelf-danger",
      )}
    >
      <ItemTypeIcon type={item.type} size="sm" className="mt-0.5" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-shelf-muted">
              {itemTypeLabel(item.type)}
            </span>
            {item.is_urgent && (
              <span className="badge shrink-0 gap-1 whitespace-nowrap bg-shelf-danger-soft text-shelf-danger">
                <Icon name="alertCircle" className="h-3 w-3 shrink-0" />
                Срочно
              </span>
            )}
          </div>
          <ItemStatusBadge status={item.status} />
        </div>

        <p className="mt-1.5 break-words text-[15px] font-semibold leading-snug text-shelf-ink">
          {item.title}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-shelf-muted">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Icon name="users" className="h-3.5 w-3.5 shrink-0" />
            <span className="max-w-[12rem] truncate">{assigneeNames}</span>
          </span>

          {item.due_at && (
            <span
              className={clsx(
                "inline-flex items-center gap-1.5",
                danger && "font-semibold text-shelf-danger",
              )}
            >
              <Icon name="calendar" className="h-3.5 w-3.5 shrink-0" />
              до {formatDue(item.due_at, withTime)}
            </span>
          )}

          {item.estimated_cost != null && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="coins" className="h-3.5 w-3.5 shrink-0" />
              ≈ {item.estimated_cost} ₽
            </span>
          )}
        </div>
      </div>

      <Icon
        name="chevronRight"
        className="mt-1 hidden h-4 w-4 shrink-0 text-shelf-muted/40 transition group-hover:translate-x-0.5 group-hover:text-shelf-accent sm:block"
      />
    </Link>
  );
}
