import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { QuickAddForm } from "@/components/shelf/QuickAddForm";
import { ShelfClient } from "@/components/shelf/ShelfClient";
import { withAssignees } from "@/lib/items";
import { AvatarStack } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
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
      "id,title,type,status,is_urgent,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at",
      { count: "exact" },
    )
    .neq("status", "archived")
    .order("is_urgent", { ascending: false })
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
    <div className="flex flex-col gap-6 sm:gap-7">
      <div className="page-enter">
        <PageHeader
          eyebrow="Наша полка"
          title={family.name}
          description="Покупки, задачи и события семьи — в одном спокойном списке."
          actions={
            <div className="inline-flex items-center gap-3 rounded-full border border-shelf-line/70 bg-shelf-card/70 py-1.5 pl-1.5 pr-4 shadow-soft backdrop-blur">
              <AvatarStack members={members} />
              <span className="text-xs font-medium text-shelf-muted">
                В семье:{" "}
                <span className="font-bold text-shelf-ink">
                  {members.length}
                </span>
              </span>
            </div>
          }
        />
      </div>

      <QuickAddForm />

      <div className="page-enter-delayed flex flex-col gap-4">
        <ShelfClient items={itemsWithAssignees} members={members} />

        <div className="flex flex-col items-center gap-3">
          {!showAll && total > PAGE_SIZE && (
            <p className="text-xs text-shelf-muted">
              Показано {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, total)} из {total}
            </p>
          )}

          {hasMore && (
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                href={`/?page=${page + 1}`}
                className="btn-secondary text-xs"
              >
                Показать ещё (
                {Math.min(PAGE_SIZE, total - page * PAGE_SIZE)})
              </Link>
              <Link href="/?all=1" className="btn-secondary text-xs">
                Показать все
              </Link>
            </div>
          )}

          {showAll && total > PAGE_SIZE && (
            <Link
              href="/"
              className="text-xs font-semibold text-shelf-accent underline decoration-shelf-accent/30 underline-offset-4 transition hover:text-shelf-accent-hover"
            >
              Показать первые {PAGE_SIZE}
            </Link>
          )}
        </div>
      </div>

      <footer className="mt-1 flex flex-col-reverse items-stretch gap-3 border-t border-shelf-line/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/family"
          className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-shelf-accent transition hover:text-shelf-accent-hover sm:justify-start"
        >
          <Icon name="users" className="h-4 w-4" />
          Настройки семьи
        </Link>
        <div className="flex justify-center sm:justify-end">
          <LogoutButton className="w-full text-xs sm:w-auto" />
        </div>
      </footer>
    </div>
  );
}
