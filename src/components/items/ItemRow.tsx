import Link from "next/link";
import {
  STATUS_LABELS,
  TYPE_LABELS,
  type FamilyMember,
  type Item,
} from "@/types";
import { formatDue } from "@/lib/dates";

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
      .join(", ") || "—";

  return (
    <Link href={`/items/${item.id}`} className="card block hover:border-shelf-accent">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{item.title}</p>
          <p className="mt-0.5 text-xs text-shelf-muted">
            {TYPE_LABELS[item.type]} · {assigneeNames}
            {item.due_at && (
              <span className={danger ? "text-shelf-danger" : undefined}>
                {" "}· до {formatDue(item.due_at, withTime)}
              </span>
            )}
            {item.estimated_cost != null && <> · ≈{item.estimated_cost} ₽</>}
          </p>
        </div>
        <span className="badge shrink-0 bg-shelf-bg text-shelf-muted">
          {STATUS_LABELS[item.status]}
        </span>
      </div>
    </Link>
  );
}
