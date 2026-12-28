import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { TodayClient } from "@/components/today/TodayClient";
import { withAssignees } from "@/lib/items";
import type { Item } from "@/types";

export const metadata = { title: "Сегодня — Наша полка" };

export default async function TodayPage() {
  const { members } = await requireFamily();
  const supabase = createClient();

  const { data: items } = await supabase
    .from("items")
    .select("id,title,type,status,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at")
    .in("status", ["new", "planned", "in_progress"])
    .order("due_at", { ascending: true, nullsFirst: false });

  const itemsWithAssignees = await withAssignees(
    supabase,
    (items ?? []) as Omit<Item, "assignee_ids">[],
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Сегодня</h1>
      <TodayClient items={itemsWithAssignees} members={members} />
    </div>
  );
}
