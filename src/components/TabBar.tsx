"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  {
    href: "/",
    label: "記帳",
    icon: (
      <path d="M5 4.5h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1ZM7 8.5h6M7 12h4" />
    ),
  },
  {
    href: "/stats",
    label: "統計",
    icon: <path d="M4.5 16V10M10 16V4.5M15.5 16v-8" />,
  },
  {
    href: "/me",
    label: "我的",
    icon: (
      <path d="M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4.5 16.5c.8-2.6 2.9-4 5.5-4s4.7 1.4 5.5 4" />
    ),
  },
];

const HIDDEN_ON = ["/login", "/register"];

export function TabBar() {
  const pathname = usePathname();
  if (HIDDEN_ON.includes(pathname)) return null;

  return (
    <nav className="flex border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-1 flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] ${
              active ? "text-wood-dark" : "text-muted"
            }`}
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
              aria-hidden
            >
              {tab.icon}
            </svg>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
