import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC } from "next/font/google";
import { TabBar } from "@/components/TabBar";
import "./globals.css";

const notoSansTC = Noto_Sans_TC({
  variable: "--font-noto-sans-tc",
  weight: ["300", "400", "500"],
  preload: false,
});

export const metadata: Metadata = {
  title: "AI 記帳本",
  description: "用一句話記帳，AI 幫你整理",
};

export const viewport: Viewport = {
  themeColor: "#f6f3ee",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant-TW" className={`${notoSansTC.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <div className="mx-auto flex h-dvh w-full max-w-md flex-col bg-paper">
          {children}
          <TabBar />
        </div>
      </body>
    </html>
  );
}
