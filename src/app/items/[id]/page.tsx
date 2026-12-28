import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { ItemCardForm } from "@/components/items/ItemCardForm";
import { withAssignees } from "@/lib/items";
import { TYPE_LABELS, type Item } from "@/types";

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
    .select("*")
    .eq("id", params.id)
    .maybeSingle();
  if (!data) notFound();
  const [item] = await withAssignees(supabase, [
    data as Omit<Item, "assignee_ids">,
  ]);

  const authorName =
    members.find((m) => m.user_id === item.created_by)?.display_name ?? "—";

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Link href="/" className="text-sm text-shelf-accent underline">
          ← Полка
        </Link>
        <h1 className="mt-1 break-words text-xl font-bold">{item.title}</h1>
        <p className="mt-0.5 text-xs text-shelf-muted">
          {TYPE_LABELS[item.type]} · добавил(а) {authorName} ·{" "}
          {new Date(item.created_at).toLocaleDateString("ru-RU")}
        </p>
      </header>

      <ItemCardForm
        item={item}
        members={members}
        isOwner={family.owner_id === me.id}
      />
    </div>
  );
}
