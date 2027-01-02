import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { LoadClient } from "@/components/load/LoadClient";
import { withAssignees } from "@/lib/items";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Item } from "@/types";

export const metadata = { title: "Нагрузка — Наша полка" };

export default async function LoadPage() {
  const { members, me } = await requireFamily();
  const supabase = createClient();

  const { data: items } = await supabase
    .from("items")
    .select("id,title,type,status,is_urgent,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at")
    .in("status", ["new", "planned", "in_progress"]);

  const itemsWithAssignees = await withAssignees(
    supabase,
    (items ?? []) as Omit<Item, "assignee_ids">[],
  );

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <div className="page-enter">
        <PageHeader
          eyebrow="Распределение дел"
          title="Нагрузка"
          description="Сколько открытых дел у каждого участника семьи прямо сейчас."
        />
      </div>
      <LoadClient items={itemsWithAssignees} members={members} meId={me.id} />
    </div>
  );
}
