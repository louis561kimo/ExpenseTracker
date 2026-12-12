"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Me = { id: string; email: string; name: string; role: "user" | "admin" };

export default function MePage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setMe(data.user))
      .catch(() => router.replace("/login"));
  }, [router]);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
        <p className="text-[11px] tracking-[0.25em] text-muted">AI 記帳本</p>
        <h1 className="mt-1 text-2xl font-light">我的</h1>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-8">
        {!me ? (
          <p className="py-20 text-center text-sm text-muted">讀取中…</p>
        ) : (
          <>
            <section className="flex items-center gap-4 rounded-3xl bg-card p-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-paper text-xl font-light text-wood-dark">
                {me.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-lg">{me.name}</p>
                <p className="truncate text-sm text-muted">{me.email}</p>
              </div>
              {me.role === "admin" && (
                <span className="ml-auto shrink-0 rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted">
                  管理員
                </span>
              )}
            </section>

            <button
              onClick={logout}
              disabled={loggingOut}
              className="mt-4 w-full rounded-3xl bg-card py-4 text-sm text-clay active:bg-line/60 disabled:opacity-50"
            >
              {loggingOut ? "登出中…" : "登出"}
            </button>
          </>
        )}
      </main>
    </div>
  );
}
