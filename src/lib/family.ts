import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Family, FamilyMember } from "@/types";

export interface Me {
  id: string;
  email: string | null;
}

export interface FamilyContext {
  family: Family;
  members: FamilyMember[];
  me: Me;
}

/**
 * Семья текущего пользователя или null.
 * Запросы идут под RLS — чужие семьи недоступны в принципе.
 */
export async function getFamilyContext(): Promise<FamilyContext | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: membership } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) return null;

  const [{ data: family }, { data: members }] = await Promise.all([
    supabase
      .from("families")
      .select("id, name, owner_id, invite_code, created_at")
      .eq("id", membership.family_id)
      .single(),
    supabase
      .from("family_members")
      .select("family_id, user_id, display_name, role, joined_at")
      .eq("family_id", membership.family_id)
      .order("joined_at"),
  ]);

  if (!family) return null;

  return {
    family: family as Family,
    members: (members ?? []) as FamilyMember[],
    me: { id: user.id, email: user.email ?? null },
  };
}

/** Требует семью: без неё — редирект на онбординг. */
export async function requireFamily(): Promise<FamilyContext> {
  const ctx = await getFamilyContext();
  if (!ctx) redirect("/onboarding");
  return ctx;
}
