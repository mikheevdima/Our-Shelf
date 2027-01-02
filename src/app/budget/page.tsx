import { createClient } from "@/lib/supabase/server";
import { requireFamily } from "@/lib/family";
import { BudgetClient } from "@/components/budget/BudgetClient";
import { withAssignees } from "@/lib/items";
import { PageHeader } from "@/components/ui/PageHeader";
import type { BudgetLimit, Item } from "@/types";

export const metadata = { title: "Бюджет — Наша полка" };

export default async function BudgetPage() {
  const { members } = await requireFamily();
  const supabase = createClient();

  // Лимиты — все месяцы (выбор месяца на клиенте). Траты — закрытые покупки
  // с фактической стоимостью и датой закрытия (архив сохраняет completed_at).
  const [{ data: limits }, { data: purchases }] = await Promise.all([
    supabase.from("budget_limits").select("*").order("category"),
    supabase
      .from("items")
      .select("id,title,type,status,is_urgent,created_by,due_at,category,estimated_cost,actual_cost,created_at,updated_at,completed_at")
      .eq("type", "purchase")
      .in("status", ["done", "archived"])
      .not("actual_cost", "is", null)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false }),
  ]);

  const purchasesWithAssignees = await withAssignees(
    supabase,
    (purchases ?? []) as Omit<Item, "assignee_ids">[],
  );

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <div className="page-enter">
        <PageHeader
          eyebrow="Деньги семьи"
          title="Бюджет"
          description="Лимиты по категориям и закрытые покупки — всё в одном месячном срезе."
        />
      </div>
      <BudgetClient
        limits={(limits ?? []) as BudgetLimit[]}
        purchases={purchasesWithAssignees}
        members={members}
      />
    </div>
  );
}
