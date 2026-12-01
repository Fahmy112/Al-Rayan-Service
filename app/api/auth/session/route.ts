import { NextRequest, NextResponse } from "next/server";
import { getAuthSecret, SESSION_COOKIE_NAME, verifySessionToken } from "../../../../lib/auth";

export async function GET(request: NextRequest) {
  const secret = getAuthSecret();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = secret && token ? await verifySessionToken(token, secret) : null;

  if (!session) {
    return NextResponse.json({ error: "يجب تسجيل الدخول للمتابعة" }, { status: 401 });
  }

  return NextResponse.json({ username: session.username, role: session.role });
}
