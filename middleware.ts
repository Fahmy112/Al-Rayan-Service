import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAuthSecret, SESSION_COOKIE_NAME, verifySessionToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isApiRoute = pathname.startsWith("/api/");
  const isLoginPage = pathname === "/login";
  const isAuthEndpoint =
    pathname === "/api/auth/login" || pathname === "/api/auth/logout";

  if (!isApiRoute && /\.[^/]+$/.test(pathname)) return NextResponse.next();
  if (isAuthEndpoint) return NextResponse.next();

  const secret = getAuthSecret();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const username = secret && token ? await verifySessionToken(token, secret) : null;

  if (isLoginPage) {
    if (username) return NextResponse.redirect(new URL("/", request.url));
    if (!secret && request.nextUrl.searchParams.get("error") !== "not-configured") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "not-configured");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (username) return NextResponse.next();

  if (isApiRoute) {
    return NextResponse.json(
      { error: secret ? "يجب تسجيل الدخول للمتابعة" : "إعدادات تسجيل الدخول غير مكتملة" },
      { status: secret ? 401 : 503 }
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  if (!secret) loginUrl.searchParams.set("error", "not-configured");
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
