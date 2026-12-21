import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { TYPE_LABELS, type ItemType } from "@/types";

export default async function ShelfPage() {
  const supabase = createClient();
  const { family, members } = await requireFamily();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .neq("status", "archived")
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  const open = (items ?? []).filter((i) => i.status !== "done");
  const done = (items ?? []).filter((i) => i.status === "done");

  const memberName = (userId: string | null) =>
    members.find((m) => m.user_id === userId)?.display_name ?? "—";

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold">{family.name}</h1>
        <span className="text-xs text-shelf-muted">
          участников: {members.length}
        </span>
      </header>

      {/* Быстрое добавление будет на этапе 2 */}
      <div className="card border-dashed text-sm text-shelf-muted">
        Быстрое добавление «Что нужно?» появится на этапе 2 (Полка).
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-shelf-muted">
          Открытые ({open.length})
        </h2>
        {open.length === 0 ? (
          <p className="text-sm text-shelf-muted">Пока пусто — полка свободна.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {open.map((item) => (
              <li key={item.id} className="card">
                <ShelfItemRow item={item} memberName={memberName(item.assignee_id)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-shelf-muted">
            Готово ({done.length})
          </h2>
          <ul className="flex flex-col gap-2">
            {done.map((item) => (
              <li key={item.id} className="card opacity-70">
                <ShelfItemRow item={item} memberName={memberName(item.assignee_id)} />
              </li>
            ))}
          </ul>
        </section>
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

function ShelfItemRow({
  item,
  memberName,
}: {
  item: {
    id: string;
    title: string;
    type: ItemType;
    status: string;
    due_at: string | null;
    estimated_cost: number | string | null;
  };
  memberName: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate font-medium">{item.title}</p>
        <p className="mt-0.5 text-xs text-shelf-muted">
          {TYPE_LABELS[item.type]} · {memberName}
          {item.due_at && <> · до {new Date(item.due_at).toLocaleDateString("ru-RU")}</>}
          {item.estimated_cost != null && <> · ≈{item.estimated_cost} ₽</>}
        </p>
      </div>
      <span className="badge bg-shelf-bg text-shelf-muted">{item.status}</span>
    </div>
  );
}
