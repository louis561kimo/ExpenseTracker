"use client";

import { useEffect, useState } from "react";
import { todayKey } from "@/lib/dates";
import { formatAmount } from "@/lib/types";

type Period = "month" | "year";

type CategoryStat = {
  type: "expense" | "income";
  category: string;
  total: number;
  count: number;
};

type Stats = {
  totalExpense: number;
  totalIncome: number;
  categories: CategoryStat[];
  monthly: number[] | null;
};

// value: 月 = "YYYY-MM"，年 = "YYYY"
function shift(period: Period, value: string, delta: number) {
  if (period === "year") return String(Number(value) + delta);
  const [year, month] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return date.toISOString().slice(0, 7);
}

function periodLabel(period: Period, value: string) {
  if (!value) return " ";
  return period === "year" ? `${value}年` : `${value.slice(0, 4)}年${Number(value.slice(5))}月`;
}

export default function StatsPage() {
  const [period, setPeriod] = useState<Period>("month");
  // null 代表「目前這個月／這一年」，等瀏覽器端知道今天日期再決定
  const [value, setValue] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [kind, setKind] = useState<CategoryStat["type"]>("expense");
  const [activeMonth, setActiveMonth] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const thisMonth = todayKey().slice(0, 7);
    const target = value ?? (period === "month" ? thisMonth : thisMonth.slice(0, 4));
    let cancelled = false;
    fetch(`/api/expenses/stats?period=${period}&value=${target}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) throw new Error(data.error);
        setCurrentMonth(thisMonth);
        setValue(target);
        setStats(data);
        setError("");
      })
      .catch((err) => !cancelled && setError(err.message ?? "讀取統計失敗"));
    return () => {
      cancelled = true;
    };
  }, [period, value]);

  function changePeriod(next: Period) {
    if (next === period || !value) return;
    setStats(null);
    setActiveMonth(null);
    setPeriod(next);
    if (next === "year") setValue(value.slice(0, 4));
    else setValue(value.slice(0, 4) === currentMonth.slice(0, 4) ? currentMonth : `${value}-12`);
  }

  function step(delta: number) {
    if (!value) return;
    setStats(null);
    setActiveMonth(null);
    setValue(shift(period, value, delta));
  }

  const latest = period === "month" ? currentMonth : currentMonth.slice(0, 4);
  const canGoNext = !!value && value < latest;

  const categories = stats?.categories.filter((c) => c.type === kind) ?? [];
  const kindTotal = kind === "expense" ? stats?.totalExpense ?? 0 : stats?.totalIncome ?? 0;
  const maxCategory = categories[0]?.total ?? 0;
  const maxMonthly = Math.max(...(stats?.monthly ?? [0]), 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
        <p className="text-[11px] tracking-[0.25em] text-muted">AI 記帳本</p>
        <h1 className="mt-1 text-2xl font-light">統計</h1>
      </header>

      <main className="no-scrollbar flex-1 overflow-y-auto px-4 pb-8">
        <div className="grid grid-cols-2 rounded-full bg-line/60 p-1 text-sm">
          {(["month", "year"] as const).map((p) => (
            <button
              key={p}
              onClick={() => changePeriod(p)}
              className={`rounded-full py-1.5 transition-colors ${
                period === p ? "bg-card text-ink shadow-sm" : "text-muted"
              }`}
            >
              {p === "month" ? "月" : "年"}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => step(-1)}
            aria-label="上一期"
            className="grid size-9 place-items-center rounded-full text-muted active:bg-line/60"
          >
            ‹
          </button>
          <span className="text-base tabular-nums">{periodLabel(period, value ?? "")}</span>
          <button
            onClick={() => step(1)}
            disabled={!canGoNext}
            aria-label="下一期"
            className="grid size-9 place-items-center rounded-full text-muted active:bg-line/60 disabled:opacity-25"
          >
            ›
          </button>
        </div>

        {error && <p className="mt-4 text-center text-sm text-clay">{error}</p>}

        {!stats ? (
          !error && <p className="py-20 text-center text-sm text-muted">讀取中…</p>
        ) : (
          <>
            <section className="mt-4 rounded-3xl bg-card p-5">
              <p className="text-xs text-muted">總支出</p>
              <p className="mt-1 text-[32px] font-light leading-tight tabular-nums">
                {formatAmount(stats.totalExpense)}
              </p>
              <div className="mt-4 grid grid-cols-2 border-t border-line pt-4 text-xs text-muted">
                <span>
                  收入
                  <span className="ml-2 text-sm text-sage tabular-nums">
                    {formatAmount(stats.totalIncome)}
                  </span>
                </span>
                <span>
                  結餘
                  <span className="ml-2 text-sm text-ink tabular-nums">
                    {formatAmount(stats.totalIncome - stats.totalExpense)}
                  </span>
                </span>
              </div>
            </section>

            {stats.monthly && (
              <section className="mt-4 rounded-3xl bg-card p-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-sm">每月支出</h2>
                  <span className="text-xs text-muted tabular-nums">
                    {activeMonth === null
                      ? "點長條看金額"
                      : `${activeMonth + 1}月 ${formatAmount(stats.monthly[activeMonth])}`}
                  </span>
                </div>
                <div className="mt-4 flex h-32 items-end gap-0.5 border-b border-line">
                  {stats.monthly.map((total, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveMonth(activeMonth === i ? null : i)}
                      aria-label={`${i + 1}月支出 ${formatAmount(total)}`}
                      className="flex h-full flex-1 items-end justify-center"
                    >
                      <span
                        className={`block w-full max-w-4 rounded-t-[4px] transition-colors ${
                          activeMonth === i ? "bg-wood-dark" : "bg-wood/80"
                        }`}
                        style={{ height: maxMonthly ? `${(total / maxMonthly) * 100}%` : 0 }}
                      />
                    </button>
                  ))}
                </div>
                <div className="mt-1.5 flex gap-0.5 text-center text-[10px] text-muted">
                  {stats.monthly.map((_, i) => (
                    <span key={i} className="flex-1">
                      {i + 1}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-4 rounded-3xl bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm">分類統計</h2>
                <div className="flex gap-1 text-xs">
                  {(["expense", "income"] as const).map((k) => (
                    <button
                      key={k}
                      onClick={() => setKind(k)}
                      className={`rounded-full px-3 py-1 ${
                        kind === k ? "bg-paper text-ink" : "text-muted"
                      }`}
                    >
                      {k === "expense" ? "支出" : "收入"}
                    </button>
                  ))}
                </div>
              </div>

              {categories.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted">這段期間沒有記錄</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {categories.map((c) => (
                    <li key={c.category}>
                      <div className="flex items-baseline justify-between text-sm">
                        <span>
                          {c.category}
                          <span className="ml-2 text-[11px] text-muted">{c.count} 筆</span>
                        </span>
                        <span className="tabular-nums">
                          {formatAmount(c.total)}
                          <span className="ml-2 inline-block w-9 text-right text-[11px] text-muted">
                            {Math.round((c.total / kindTotal) * 100)}%
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-r-[4px] bg-paper">
                        <div
                          className={`h-full rounded-r-[4px] ${kind === "expense" ? "bg-wood/80" : "bg-sage/80"}`}
                          style={{ width: `${(c.total / maxCategory) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
