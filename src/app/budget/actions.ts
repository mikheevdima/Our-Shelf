"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { error?: string };

/** Установить/изменить лимит по категории на месяц (upsert по unique family+category+month). */
export async function setBudgetLimitAction(
  formData: FormData,
): Promise<ActionResult> {
  const category = String(formData.get("category") ?? "").trim();
  const month = String(formData.get("month") ?? "").trim();
  const rawAmount = String(formData.get("limit_amount") ?? "")
    .trim()
    .replace(",", ".");

  if (!category) return { error: "Введите категорию" };
  if (category.length > 60)
    return { error: "Категория слишком длинная (макс. 60)" };
  if (!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(month))
    return { error: "Некорректный месяц" };
  if (!rawAmount) return { error: "Введите сумму лимита" };
  const limitAmount = Number(rawAmount);
  if (!Number.isFinite(limitAmount) || limitAmount < 0 || limitAmount > 99_999_999.99)
    return { error: "Лимит — число от 0 до 99 999 999,99" };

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

  const { error } = await supabase.from("budget_limits").upsert(
    {
      family_id: membership.family_id,
      category,
      month,
      limit_amount: limitAmount,
    },
    { onConflict: "family_id,category,month" },
  );
  if (error) return { error: error.message };

  revalidatePath("/budget");
  return {};
}

/** Удалить лимит (RLS ограничивает строками своей семьи). */
export async function deleteBudgetLimitAction(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { error } = await supabase.from("budget_limits").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/budget");
  return {};
}
