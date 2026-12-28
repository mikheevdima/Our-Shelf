import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { LoadClient } from "@/components/load/LoadClient";
import { withAssignees } from "@/lib/items";
import type { Item } from "@/types";

export const metadata = { title: "Нагрузка — Наша полка" };

export default async function LoadPage() {
  const { family, members, me } = await requireFamily();
  const supabase = createClient();

  const { data: items } = await supabase
    .from("items")
    .select("id,title,type,status,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at")
    .in("status", ["new", "planned", "in_progress"]);

  const itemsWithAssignees = await withAssignees(
    supabase,
    (items ?? []) as Omit<Item, "assignee_ids">[],
  );

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-xl font-bold">Нагрузка</h1>
        <p className="mt-0.5 text-xs text-shelf-muted">{family.name}</p>
      </header>
      <LoadClient items={itemsWithAssignees} members={members} meId={me.id} />
    </div>
  );
}
