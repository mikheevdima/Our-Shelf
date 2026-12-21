import { requireFamily } from "@/lib/family";

export const metadata = { title: "Сегодня — Наша полка" };

export default async function TodayPage() {
  await requireFamily();

  return (
    <div className="flex flex-col gap-4 pt-6">
      <h1 className="text-xl font-bold">Сегодня</h1>
      <div className="card border-dashed text-sm text-shelf-muted">
        Экран появится на этапе 3: просроченные, дела на сегодня и на
        ближайшие 7 дней.
      </div>
    </div>
  );
}
