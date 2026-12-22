"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { error?: string };

/** Создать семью (RPC create_family: атомарно family + владелец-участник). */
export async function createFamilyAction(formData: FormData): Promise<ActionResult> {
  const familyName = String(formData.get("family_name") ?? "").trim();
  const displayName = String(formData.get("display_name") ?? "").trim();

  if (!familyName || !displayName) {
    return { error: "Заполните название семьи и ваше имя" };
  }

  const supabase = createClient();
  // getUser обновляет протухший токен и пишет свежие куки; без него
  // rpc уйдёт под anon и упадёт с "not authenticated".
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { error } = await supabase.rpc("create_family", {
    family_name: familyName,
    member_display_name: displayName,
  });

  if (error) {
    return { error: friendlyError(error.message) };
  }

  revalidatePath("/", "layout");
  redirect("/family");
}

/** Вступить в семью по коду приглашения. */
export async function joinFamilyAction(formData: FormData): Promise<ActionResult> {
  const code = String(formData.get("invite_code") ?? "").trim();
  const displayName = String(formData.get("display_name") ?? "").trim();

  if (!code || !displayName) {
    return { error: "Заполните код приглашения и ваше имя" };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Нужно войти" };

  const { error } = await supabase.rpc("join_family", {
    code,
    member_display_name: displayName,
  });

  if (error) {
    return { error: friendlyError(error.message) };
  }

  revalidatePath("/", "layout");
  redirect("/family");
}

function friendlyError(message: string): string {
  if (message.includes("not authenticated")) return "Нужно войти";
  if (message.includes("уже состоит")) return "Вы уже состоите в семье";
  if (message.includes("не найден")) return "Код приглашения не найден";
  return message;
}
