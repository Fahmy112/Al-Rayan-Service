import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getAuthSecret,
  isValidPasswordHash,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "../../../../lib/auth";
import { getUsersCollection, normalizeUsername } from "../../../../lib/users";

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

  const submittedUsername = username.trim();
  const configuredUsername = process.env.ADMIN_USERNAME?.trim();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.replace(/\\\$/g, "$");
  const secret = getAuthSecret();

  if (!configuredUsername || !passwordHash || !isValidPasswordHash(passwordHash) || !secret) {
    return NextResponse.json(
      { error: "إعدادات تسجيل الدخول غير مكتملة. يرجى مراجعة إعدادات الخادم." },
      { status: 503 }
    );
  }

  let role: "manager" | "staff";
  let authenticatedUsername: string;
  if (submittedUsername === configuredUsername) {
    if (!(await bcrypt.compare(password, passwordHash))) {
      return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, { status: 401 });
    }
    role = "manager";
    authenticatedUsername = configuredUsername;
  } else {
    const users = await getUsersCollection();
    const user = await users.findOne({
      usernameKey: normalizeUsername(submittedUsername),
    });

    if (
      !user ||
      !isValidPasswordHash(user.passwordHash) ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, { status: 401 });
    }

    role = "staff";
    authenticatedUsername = user.username;
  }

  const token = await createSessionToken(authenticatedUsername, role, secret);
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
