import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getAuthSecret,
  isValidPasswordHash,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "../../../../lib/auth";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بيانات الطلب غير صالحة" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "بيانات الطلب غير صالحة" }, { status: 400 });
  }

  const { username, password } = body as { username?: unknown; password?: unknown };
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password ||
    new TextEncoder().encode(password).byteLength > 72
  ) {
    return NextResponse.json({ error: "أدخل اسم المستخدم وكلمة المرور بشكل صحيح" }, { status: 400 });
  }

  const configuredUsername = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.replace(/\\\$/g, "$");
  const secret = getAuthSecret();

  if (!configuredUsername || !passwordHash || !isValidPasswordHash(passwordHash) || !secret) {
    return NextResponse.json(
      { error: "إعدادات تسجيل الدخول غير مكتملة. يرجى مراجعة إعدادات الخادم." },
      { status: 503 }
    );
  }

  const passwordMatches = await bcrypt.compare(password, passwordHash);
  if (username !== configuredUsername || !passwordMatches) {
    return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, { status: 401 });
  }

  const token = await createSessionToken(configuredUsername, secret);
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
