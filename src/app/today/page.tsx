import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { TodayClient } from "@/components/today/TodayClient";
import type { Item } from "@/types";

export const metadata = { title: "Сегодня — Наша полка" };

export default async function TodayPage() {
  const { members } = await requireFamily();
  const supabase = createClient();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .in("status", ["new", "planned", "in_progress"])
    .order("due_at", { ascending: true, nullsFirst: false });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Сегодня</h1>
      <TodayClient items={(items ?? []) as Item[]} members={members} />
    </div>
  );
}
