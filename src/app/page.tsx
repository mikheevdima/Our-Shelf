import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { QuickAddForm } from "@/components/shelf/QuickAddForm";
import { ShelfClient } from "@/components/shelf/ShelfClient";
import type { Item } from "@/types";

export default async function ShelfPage() {
  const supabase = createClient();
  const { family, members } = await requireFamily();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .neq("status", "archived")
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-baseline justify-between gap-2">
        <h1 className="min-w-0 truncate text-xl font-bold">{family.name}</h1>
        <span className="shrink-0 text-xs text-shelf-muted">
          участников: {members.length}
        </span>
      </header>

      <QuickAddForm />

      <ShelfClient items={(items ?? []) as Item[]} members={members} />

      <footer className="mt-4 flex items-center justify-between border-t border-shelf-line pt-4">
        <Link href="/family" className="text-sm text-shelf-accent underline">
          Настройки семьи
        </Link>
        <LogoutButton />
      </footer>
    </div>
  );
}
