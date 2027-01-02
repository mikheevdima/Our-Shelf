import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { TodayClient } from "@/components/today/TodayClient";
import { withAssignees } from "@/lib/items";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Item } from "@/types";

export const metadata = { title: "Сегодня — Наша полка" };

export default async function TodayPage() {
  const { members } = await requireFamily();
  const supabase = createClient();

  const { data: items } = await supabase
    .from("items")
    .select("id,title,type,status,is_urgent,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at")
    .in("status", ["new", "planned", "in_progress"])
    .order("is_urgent", { ascending: false })
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  const itemsWithAssignees = await withAssignees(
    supabase,
    (items ?? []) as Omit<Item, "assignee_ids">[],
  );

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <div className="page-enter">
        <PageHeader
          eyebrow="План на день"
          title="Сегодня"
          description="Сроки, которые важно не пропустить, и дела на ближайшую неделю."
        />
      </div>
      <div className="page-enter-delayed">
        <TodayClient items={itemsWithAssignees} members={members} />
      </div>
    </div>
  );
}
