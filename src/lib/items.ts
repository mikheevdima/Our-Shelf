import type { SupabaseClient } from "@supabase/supabase-js";
import type { Item } from "@/types";

type ItemRow = Omit<Item, "assignee_ids">;

/**
 * Подмешивает к делам список ответственных из item_assignees (many-to-many).
 * RLS ограничивает выборку семьёй текущего пользователя.
 */
export async function withAssignees(
  supabase: SupabaseClient,
  items: ItemRow[],
): Promise<Item[]> {
  if (items.length === 0) return [];

  const ids = items.map((i) => i.id);
  const { data } = await supabase
    .from("item_assignees")
    .select("item_id, user_id")
    .in("item_id", ids);

  const byItem = new Map<string, string[]>();
  for (const row of (data ?? []) as { item_id: string; user_id: string }[]) {
    const list = byItem.get(row.item_id) ?? [];
    list.push(row.user_id);
    byItem.set(row.item_id, list);
  }

  return items.map((i) => ({ ...i, assignee_ids: byItem.get(i.id) ?? [] }));
}
