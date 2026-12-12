"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Props = { mode: "login" | "register" };

const inputClass =
  "w-full rounded-2xl border border-line bg-card px-4 py-3 text-base placeholder:text-muted/60 focus:border-wood focus:outline-none";

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { email, password, name: name || undefined } : { email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "發生錯誤");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-center px-6 pb-16">
      <p className="text-[11px] tracking-[0.25em] text-muted">AI 記帳本</p>
      <h1 className="mt-1 text-2xl font-light">{isRegister ? "建立帳號" : "歡迎回來"}</h1>
      <p className="mt-2 text-sm text-muted">
        {isRegister ? "用一句話記帳，從這裡開始。" : "登入後繼續記帳。"}
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-3">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
        <input
          type="password"
          required
          minLength={isRegister ? 8 : undefined}
          autoComplete={isRegister ? "new-password" : "current-password"}
          placeholder={isRegister ? "密碼（至少 8 個字元）" : "密碼"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
        {isRegister && (
          <input
            autoComplete="nickname"
            placeholder="暱稱（選填）"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        )}

        {error && <p className="px-1 text-sm text-clay">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-3 w-full rounded-full bg-wood py-3 text-sm tracking-widest text-card transition-colors active:bg-wood-dark disabled:opacity-50"
        >
          {submitting ? "請稍候…" : isRegister ? "註冊" : "登入"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isRegister ? "已經有帳號了？" : "還沒有帳號？"}
        <Link href={isRegister ? "/login" : "/register"} className="ml-1 text-wood-dark underline-offset-4 hover:underline">
          {isRegister ? "登入" : "註冊"}
        </Link>
      </p>
    </div>
  );
}
