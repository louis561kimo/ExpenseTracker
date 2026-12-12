import { NextResponse, type NextRequest } from "next/server";
import { decryptSession, SESSION_COOKIE } from "@/lib/session";

const AUTH_PAGES = ["/login", "/register"];

// 只做樂觀檢查（驗 cookie 簽章，不查 DB）；API 會在各自的 route 裡再驗一次
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await decryptSession(request.cookies.get(SESSION_COOKIE)?.value);
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!session && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }
  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/", request.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
