import { formatAmount, type ExpenseItem } from "@/lib/types";

type Props = {
  monthLabel: string;
  items: ExpenseItem[];
  elapsedDays: number;
};

export function MonthSummary({ monthLabel, items, elapsedDays }: Props) {
  const expenses = items.filter((item) => item.type === "expense");
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalIncome = items
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const byCategory = new Map<string, number>();
  for (const item of expenses) {
    byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + item.amount);
  }
  const topCategories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <section className="mx-4 rounded-3xl bg-card p-5 shadow-[0_1px_2px_rgba(59,55,51,0.04),0_8px_24px_-12px_rgba(59,55,51,0.12)]">
      <p className="text-xs text-muted">{monthLabel}目前支出</p>
      <p className="mt-1 text-[32px] font-light leading-tight tabular-nums">
        {formatAmount(totalExpense)}
      </p>

      <div className="mt-4 flex gap-6 text-xs text-muted">
        <span>
          收入 <span className="ml-1 text-sage tabular-nums">{formatAmount(totalIncome)}</span>
        </span>
        <span>
          日均{" "}
          <span className="ml-1 text-ink tabular-nums">
            {formatAmount(elapsedDays ? totalExpense / elapsedDays : 0)}
          </span>
        </span>
      </div>

      {topCategories.length > 0 && (
        <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
          {topCategories.map(([category, amount]) => (
            <li key={category} className="flex items-center gap-3 text-xs">
              <span className="w-8 shrink-0 text-muted">{category}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper">
                <span
                  className="block h-full rounded-full bg-wood/70"
                  style={{ width: `${(amount / totalExpense) * 100}%` }}
                />
              </span>
              <span className="w-16 shrink-0 text-right tabular-nums">{formatAmount(amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
