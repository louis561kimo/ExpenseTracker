"use client";

import { useState, type FormEvent } from "react";

type Props = {
  submitting: boolean;
  onSubmit: (text: string) => Promise<boolean>;
};

export function EntryBar({ submitting, onSubmit }: Props) {
  const [text, setText] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    if (await onSubmit(text)) setText("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-line bg-card/90 px-4 py-3 backdrop-blur"
    >
      <div className="flex items-center gap-2 rounded-full bg-paper py-1.5 pr-1.5 pl-4">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          enterKeyHint="send"
          placeholder="午餐拉麵 180，搭捷運 35…"
          className="min-w-0 flex-1 bg-transparent text-base placeholder:text-muted/70 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          aria-label="記一筆"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-wood text-card transition-opacity disabled:opacity-35"
        >
          {submitting ? (
            <span className="size-4 animate-spin rounded-full border-2 border-card/40 border-t-card" />
          ) : (
            <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
              <path d="M10 15V5M5 9.5 10 4.5l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
}
