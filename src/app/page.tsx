"use client";

import { useEffect, useMemo, useState } from "react";
import { DateStrip } from "@/components/DateStrip";
import { EntryBar } from "@/components/EntryBar";
import { MonthSummary } from "@/components/MonthSummary";
import { addDays, daysInMonth, toDayKey, todayKey, type DayKey } from "@/lib/dates";
import { formatAmount, type ExpenseItem } from "@/lib/types";

// 日期滑條往前可以看幾天
const HISTORY_DAYS = 90;

export default function Home() {
  // 「今天」只能在瀏覽器端算（Next 不允許預渲染時讀取當下時間）
  const [today, setToday] = useState<DayKey>("");
  const [selected, setSelected] = useState<DayKey>("");
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [justAdded, setJustAdded] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const now = todayKey();
    fetch(`/api/expenses?from=${addDays(now, -HISTORY_DAYS)}&to=${now}`)
      .then((res) => res.json())
      .then((data) => setExpenses(data.expenses ?? []))
      .catch(() => setError("讀取記錄失敗"))
      .finally(() => {
        setToday(now);
        setSelected(now);
        setLoading(false);
      });
  }, []);

  const days = useMemo(
    () => (today ? Array.from({ length: HISTORY_DAYS + 1 }, (_, i) => addDays(today, i - HISTORY_DAYS)) : []),
    [today],
  );
  const daysWithRecords = useMemo(
    () => new Set(expenses.map((item) => toDayKey(item.date))),
    [expenses],
  );

  const month = selected.slice(0, 7);
  const monthItems = expenses.filter((item) => item.date.startsWith(month));
  const dayItems = expenses.filter((item) => toDayKey(item.date) === selected);
  const dayExpense = dayItems
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const isCurrentMonth = month === today.slice(0, 7);
  const monthNumber = Number(month.slice(5));

  async function handleSubmit(text: string) {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/expenses/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "分析失敗");
      const added: ExpenseItem[] = data.expenses;
      if (added.length === 0) {
        setError("這段文字裡沒有找到收支資訊");
        return false;
      }
      setExpenses((prev) => [...added, ...prev]);
      setJustAdded(added.map((item) => item._id));
      setSelected(toDayKey(added[0].date));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "分析失敗");
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-end justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
        <div>
          <p className="text-[11px] tracking-[0.25em] text-muted">AI 記帳本</p>
          <h1 className="mt-1 text-2xl font-light">
            {month ? `${month.slice(0, 4)}年${monthNumber}月` : " "}
          </h1>
        </div>
        {today && selected !== today && (
          <button
            onClick={() => setSelected(today)}
            className="rounded-full border border-line px-3 py-1 text-xs text-muted active:bg-line/60"
          >
            回到今天
          </button>
        )}
      </header>

      <main className="no-scrollbar flex-1 overflow-y-auto pb-6">
        {loading ? (
          <p className="py-20 text-center text-sm text-muted">讀取中…</p>
        ) : (
          <>
            <MonthSummary
              monthLabel={isCurrentMonth ? "本月" : `${monthNumber}月`}
              items={monthItems}
              elapsedDays={isCurrentMonth ? Number(today.slice(8)) : daysInMonth(selected)}
            />

            <div className="mt-5">
              <DateStrip
                days={days}
                selected={selected}
                today={today}
                daysWithRecords={daysWithRecords}
                onSelect={setSelected}
              />
            </div>

            <section className="mx-4 mt-4">
              <div className="flex items-baseline justify-between px-1 pb-2">
                <h2 className="text-sm">
                  {Number(selected.slice(5, 7))}月{Number(selected.slice(8))}日
                </h2>
                <span className="text-xs text-muted tabular-nums">
                  支出 {formatAmount(dayExpense)}
                </span>
              </div>

              {dayItems.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-line py-12 text-center text-sm text-muted">
                  這天還沒有記錄
                </div>
              ) : (
                <ul className="overflow-hidden rounded-3xl bg-card">
                  {dayItems.map((item) => (
                    <li
                      key={item._id}
                      className={`flex items-center gap-3 border-b border-line/70 px-4 py-3.5 transition-colors duration-1000 last:border-b-0 ${
                        justAdded.includes(item._id) ? "bg-wood/5" : ""
                      }`}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-xs text-wood-dark">
                        {item.category.slice(0, 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px]">{item.description}</p>
                        <p className="text-[11px] text-muted">{item.category}</p>
                      </div>
                      <span className={`tabular-nums ${item.type === "income" ? "text-sage" : ""}`}>
                        {item.type === "income" ? "+" : "−"}
                        {formatAmount(item.amount, item.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>

      {error && (
        <p className="mx-4 mb-2 rounded-2xl bg-clay/10 px-4 py-2 text-center text-xs text-clay">
          {error}
        </p>
      )}
      <EntryBar submitting={submitting} onSubmit={handleSubmit} />
    </div>
  );
}
