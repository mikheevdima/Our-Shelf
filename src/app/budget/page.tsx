import { requireFamily } from "@/lib/family";

export const metadata = { title: "Бюджет — Наша полка" };

export default async function BudgetPage() {
  await requireFamily();

  return (
    <div className="flex flex-col gap-4 pt-6">
      <h1 className="text-xl font-bold">Бюджет</h1>
      <div className="card border-dashed text-sm text-shelf-muted">
        Экран появится на этапе 4: лимиты по категориям, траты по закрытым
        покупкам, подсветка превышений.
      </div>
    </div>
  );
}
