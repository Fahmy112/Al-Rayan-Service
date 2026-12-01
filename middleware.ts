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
  const session = secret && token ? await verifySessionToken(token, secret) : null;
  const username = session?.username;
  const isManagerOnlyRoute =
    pathname === "/accounts" ||
    pathname.startsWith("/accounts/") ||
    pathname === "/users" ||
    pathname.startsWith("/users/") ||
    pathname === "/api/admin/users" ||
    pathname.startsWith("/api/admin/users/");

  if (isLoginPage) {
    if (username) return NextResponse.redirect(new URL("/", request.url));
    if (!secret && request.nextUrl.searchParams.get("error") !== "not-configured") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "not-configured");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (session && isManagerOnlyRoute && session.role !== "manager") {
    if (isApiRoute) {
      return NextResponse.json({ error: "ليس لديك صلاحية للوصول إلى هذا القسم" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (session) return NextResponse.next();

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
