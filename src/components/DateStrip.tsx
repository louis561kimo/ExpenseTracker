"use client";

import { useEffect, useRef } from "react";
import { weekdayLabel, type DayKey } from "@/lib/dates";

type Props = {
  days: DayKey[];
  selected: DayKey;
  today: DayKey;
  daysWithRecords: Set<DayKey>;
  onSelect: (day: DayKey) => void;
};

export function DateStrip({ days, selected, today, daysWithRecords, onSelect }: Props) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [selected]);

  return (
    <div className="no-scrollbar flex snap-x gap-1.5 overflow-x-auto px-4 py-1">
      {days.map((day) => {
        const isSelected = day === selected;
        const isToday = day === today;
        return (
          <button
            key={day}
            ref={isSelected ? selectedRef : undefined}
            onClick={() => onSelect(day)}
            className={`flex w-12 shrink-0 snap-center flex-col items-center gap-1 rounded-2xl py-2.5 transition-colors ${
              isSelected ? "bg-wood text-card" : "text-ink active:bg-line/60"
            }`}
          >
            <span className={`text-[11px] ${isSelected ? "text-card/80" : "text-muted"}`}>
              {isToday ? "今天" : weekdayLabel(day)}
            </span>
            <span className="text-lg leading-none tabular-nums">{Number(day.slice(8))}</span>
            <span
              className={`size-1 rounded-full ${
                daysWithRecords.has(day) ? (isSelected ? "bg-card" : "bg-wood") : "bg-transparent"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
