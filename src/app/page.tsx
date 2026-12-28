import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { QuickAddForm } from "@/components/shelf/QuickAddForm";
import { ShelfClient } from "@/components/shelf/ShelfClient";
import { withAssignees } from "@/lib/items";
import type { Item } from "@/types";

const PAGE_SIZE = 30;

export default async function ShelfPage({
  searchParams,
}: {
  searchParams: { all?: string; page?: string };
}) {
  const supabase = createClient();
  const { family, members } = await requireFamily();

  const showAll = searchParams.all === "1";
  const page = Math.max(1, Number(searchParams.page) || 1);

  const query = supabase
    .from("items")
    .select(
      "id,title,type,status,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at",
      { count: "exact" },
    )
    .neq("status", "archived")
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (!showAll) {
    query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  }

  const { data: items, count } = await query;

  const itemsWithAssignees = await withAssignees(
    supabase,
    (items ?? []) as Omit<Item, "assignee_ids">[],
  );

  const total = count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const hasMore = !showAll && page < totalPages;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-baseline justify-between gap-2">
        <h1 className="min-w-0 truncate text-xl font-bold">{family.name}</h1>
        <span className="shrink-0 text-xs text-shelf-muted">
          участников: {members.length}
        </span>
      </header>

      <QuickAddForm />

      <ShelfClient items={itemsWithAssignees} members={members} />

      {!showAll && total > PAGE_SIZE && (
        <p className="text-center text-xs text-shelf-muted">
          Показано {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} из{" "}
          {total}
        </p>
      )}

      {hasMore && (
        <div className="flex justify-center gap-3">
          <Link
            href={`/?page=${page + 1}`}
            className="btn-secondary text-sm"
          >
            Показать ещё ({Math.min(PAGE_SIZE, total - page * PAGE_SIZE)})
          </Link>
          <Link
            href="/?all=1"
            className="btn-secondary text-sm"
          >
            Показать все
          </Link>
        </div>
      )}

      {showAll && total > PAGE_SIZE && (
        <div className="text-center">
          <Link href="/" className="text-sm text-shelf-accent underline">
            Показать первые {PAGE_SIZE}
          </Link>
        </div>
      )}

      <footer className="mt-4 flex items-center justify-between border-t border-shelf-line pt-4">
        <Link href="/family" className="text-sm text-shelf-accent underline">
          Настройки семьи
        </Link>
        <LogoutButton />
      </footer>
    </div>
  );
}
