"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { error?: string };

/** Переименовать семью (только владелец, RPC rename_family). */
export async function renameFamilyAction(
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("family_name") ?? "").trim();
  if (!name) return { error: "Название не может быть пустым" };

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { error } = await supabase.rpc("rename_family", { new_name: name });
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/family");
  revalidatePath("/", "layout");
  return {};
}

/** Сгенерировать новый код приглашения (только владелец). */
export async function rotateInviteCodeAction(): Promise<ActionResult & { code?: string }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { data, error } = await supabase.rpc<string>("rotate_invite_code");
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/family");
  return { code: data };
}

/** Удалить участника из семьи (только владелец). */
export async function removeMemberAction(
  targetUserId: string,
): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { error } = await supabase.rpc("remove_member", {
    target_user_id: targetUserId,
  });
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/family");
  return {};
}

/** Выйти из семьи. Владелец-одиночка при этом удаляет семью. */
export async function leaveFamilyAction(): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { error } = await supabase.rpc("leave_family");
  if (error) return { error: friendlyError(error.message) };

  revalidatePath("/", "layout");
  return {};
}

function friendlyError(message: string): string {
  if (message.includes("not authenticated")) return "Нужно войти";
  if (message.includes("уже состоит")) return "Вы уже состоите в семье";
  if (message.includes("не найден")) return "Код приглашения не найден";
  if (message.includes("не являетесь владельцем"))
    return "Это доступно только владельцу семьи";
  if (message.includes("нельзя удалить самого себя"))
    return "Себя удалить нельзя — используйте «Выйти из семьи»";
  if (message.includes("не может выйти из семьи с участниками"))
    return "Сначала удалите участников или передайте семью";
  if (message.includes("не состоите в семье"))
    return "Вы не состоите в семье";
  return message;
}
