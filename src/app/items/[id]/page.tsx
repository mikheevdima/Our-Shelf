import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { ItemCardForm } from "@/components/items/ItemCardForm";
import {
  ItemStatusBadge,
  ItemTypeIcon,
  itemTypeLabel,
} from "@/components/items/ItemBadges";
import { withAssignees } from "@/lib/items";
import { Icon } from "@/components/ui/Icon";
import type { Item } from "@/types";

export const metadata = { title: "Дело — Наша полка" };

export default async function ItemPage({
  params,
}: {
  params: { id: string };
}) {
  const { family, members, me } = await requireFamily();
  const supabase = createClient();

  const { data } = await supabase
    .from("items")
    .select("id,family_id,title,note,type,status,is_urgent,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at")
    .eq("id", params.id)
    .maybeSingle();
  if (!data) notFound();
  const [item] = await withAssignees(supabase, [
    data as Omit<Item, "assignee_ids">,
  ]);

  const authorName =
    members.find((m) => m.user_id === item.created_by)?.display_name ?? "—";

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="page-enter flex flex-col gap-4">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-shelf-line bg-shelf-card/70 px-3.5 py-2 text-xs font-semibold text-shelf-accent shadow-soft backdrop-blur transition hover:border-shelf-accent/20 hover:bg-shelf-card"
        >
          <Icon name="arrowLeft" className="h-4 w-4" />
          Полка
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <ItemTypeIcon type={item.type} size="md" className="mt-1" />
            <div className="min-w-0">
              <p className="eyebrow">
                {itemTypeLabel(item.type)} · добавлено{" "}
                {new Date(item.created_at).toLocaleDateString("ru-RU")}
              </p>
              <h1 className="mt-2 break-words font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-shelf-ink sm:text-4xl">
                {item.title}
              </h1>
              <p className="mt-3 text-sm text-shelf-muted">
                Добавил(а) {authorName}
              </p>
            </div>
          </div>
          <ItemStatusBadge
            status={item.status}
            className="self-start whitespace-nowrap px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div className="page-enter-delayed">
        <ItemCardForm
          item={item}
          members={members}
          isOwner={family.owner_id === me.id}
        />
      </div>
    </div>
  );
}
