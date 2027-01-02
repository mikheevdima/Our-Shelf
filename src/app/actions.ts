"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { friendlySupabaseError } from "@/lib/errors";
import type { Item, ItemStatus, ItemType } from "@/types";

export type ActionResult = { error?: string };

const TYPES: ItemType[] = ["purchase", "task", "event"];
const STATUSES: ItemStatus[] = [
  "new",
  "planned",
  "in_progress",
  "done",
  "archived",
];

/** Быстрое добавление: только название, тип task, статус new (критерий 4 ТЗ). */
export async function quickAddItemAction(
  formData: FormData,
): Promise<ActionResult> {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "Введите название" };
  if (title.length > 200) return { error: "Название слишком длинное (макс. 200)" };

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!membership) return { error: "Сначала создайте семью или вступите в неё" };

  const { error } = await supabase.from("items").insert({
    family_id: membership.family_id,
    title,
    type: "task",
    status: "new",
    created_by: user.id,
  });
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/today");
  revalidatePath("/load");
  return {};
}

/** Редактирование карточки: обновляются только переданные поля. */
export async function updateItemAction(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!item) return { error: "Дело не найдено или недоступно" };

  const patch: Record<string, unknown> = {};

  if (formData.has("title")) {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return { error: "Название не может быть пустым" };
    if (title.length > 200) return { error: "Название слишком длинное (макс. 200)" };
    patch.title = title;
  }

  if (formData.has("note")) {
    const note = String(formData.get("note") ?? "").trim();
    if (note.length > 2000) return { error: "Заметка слишком длинная (макс. 2000)" };
    patch.note = note || null;
  }

  if (formData.has("type")) {
    const type = String(formData.get("type")) as ItemType;
    if (!TYPES.includes(type)) return { error: "Неизвестный тип дела" };
    patch.type = type;
  }

  if (formData.has("status")) {
    const status = String(formData.get("status")) as ItemStatus;
    if (!STATUSES.includes(status)) return { error: "Неизвестный статус" };
    patch.status = status;
    if (status === "done") {
      patch.completed_at =
        (item as Item).completed_at ?? new Date().toISOString();
    } else if (status !== "archived") {
      // Возврат в активные статусы сбрасывает дату закрытия;
      // архивация сохраняет её — иначе закрытая покупка потеряет дату для бюджета.
      patch.completed_at = null;
    }
  }

  // Срочность меняется только из карточки: скрытый маркер подтверждает,
  // что секция «Параметры» была в форме (иначе частичное сохранение не тронет флаг).
  if (formData.has("is_urgent_present")) {
    patch.is_urgent = formData.get("is_urgent") === "on";
  }

  if (formData.has("due_at")) {
    const raw = String(formData.get("due_at") ?? "");
    if (raw) {
      const ts = Date.parse(raw);
      if (Number.isNaN(ts)) return { error: "Некорректный срок" };
      patch.due_at = new Date(ts).toISOString();
    } else {
      patch.due_at = null;
    }
  }

  if (formData.has("category")) {
    const category = String(formData.get("category") ?? "").trim();
    if (category.length > 60) return { error: "Категория слишком длинная (макс. 60)" };
    patch.category = category || null;
  }

  for (const key of ["estimated_cost", "actual_cost"] as const) {
    if (!formData.has(key)) continue;
    const raw = String(formData.get(key) ?? "").trim().replace(",", ".");
    if (!raw) {
      patch[key] = null;
      continue;
    }
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 99_999_999.99)
      return { error: "Стоимость должна быть числом от 0 до 99 999 999,99" };
    patch[key] = value;
  }

  const assigneesPresent = formData.has("assignees_present");
  const assigneeIds = Array.from(
    new Set(
      formData
        .getAll("assignee_ids")
        .map((v) => String(v))
        .filter(Boolean),
    ),
  );

  if (assigneesPresent && assigneeIds.length > 0) {
    const { data: memberRows } = await supabase
      .from("family_members")
      .select("user_id")
      .eq("family_id", (item as Item).family_id)
      .in("user_id", assigneeIds);
    if ((memberRows?.length ?? 0) !== assigneeIds.length)
      return { error: "Ответственные должны быть участниками семьи" };
  }

  if (Object.keys(patch).length === 0 && !assigneesPresent) return {};

  if (Object.keys(patch).length > 0) {
    const { data: updated, error } = await supabase
      .from("items")
      .update(patch)
      .eq("id", id)
      .select("id");
    if (error) return { error: error.message };
    if (!updated || updated.length === 0)
      return { error: "Дело не найдено или недоступно" };
  }

  if (assigneesPresent) {
    const { error } = await supabase.rpc("set_item_assignees", {
      p_item_id: id,
      p_user_ids: assigneeIds,
    });
    if (error) return { error: friendlySupabaseError(error.message) };
  }

  revalidatePath("/");
  revalidatePath(`/items/${id}`);
  revalidatePath("/today");
  revalidatePath("/load");
  return {};
}

/** Закрыть дело; для покупки можно указать фактическую стоимость. */
export async function closeItemAction(
  id: string,
  formData?: FormData,
): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!item) return { error: "Дело не найдено или недоступно" };
  if ((item as Item).status === "done") return {};

  const patch: Record<string, unknown> = {
    status: "done",
    completed_at: new Date().toISOString(),
  };

  const raw = (formData ? String(formData.get("actual_cost") ?? "") : "").trim().replace(",", ".");
  if (raw) {
    if ((item as Item).type !== "purchase")
      return { error: "Фактическая стоимость указывается только для покупки" };
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 99_999_999.99)
      return { error: "Стоимость должна быть числом от 0 до 99 999 999,99" };
    patch.actual_cost = value;
  }

  const { error } = await supabase.from("items").update(patch).eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath(`/items/${id}`);
  revalidatePath("/today");
  revalidatePath("/load");
  return {};
}

/** Удалить дело (только владелец семьи — политика items_delete_owner). */
export async function deleteItemAction(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { data: item } = await supabase
    .from("items")
    .select("id, family_id")
    .eq("id", id)
    .maybeSingle();
  if (!item) return { error: "Дело не найдено или недоступно" };

  const { data: family } = await supabase
    .from("families")
    .select("owner_id")
    .eq("id", item.family_id)
    .maybeSingle();
  if (!family || family.owner_id !== user.id)
    return { error: "Удалять дела может только владелец семьи" };

  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/today");
  revalidatePath("/load");
  return {};
}
