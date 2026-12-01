import bcrypt from "bcryptjs";
import { MongoServerError } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import {
  getAuthSecret,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "../../../../lib/auth";
import { getUsersCollection, normalizeUsername } from "../../../../lib/users";

async function isManager(request: NextRequest): Promise<boolean> {
  const secret = getAuthSecret();
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = secret && token ? await verifySessionToken(token, secret) : null;
  return session?.role === "manager";
}

export async function GET(request: NextRequest) {
  if (!(await isManager(request))) {
    return NextResponse.json({ error: "ليس لديك صلاحية للوصول إلى هذا القسم" }, { status: 403 });
  }

  const users = await getUsersCollection();
  const records = await users
    .find({}, { projection: { username: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json(
    records.map(user => ({
      id: user._id.toHexString(),
      username: user.username,
      createdAt: user.createdAt,
    }))
  );
}

export async function POST(request: NextRequest) {
  if (!(await isManager(request))) {
    return NextResponse.json({ error: "ليس لديك صلاحية للوصول إلى هذا القسم" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بيانات الطلب غير صالحة" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "بيانات الطلب غير صالحة" }, { status: 400 });
  }

  const { username, password } = body as { username?: unknown; password?: unknown };
  if (
    typeof username !== "string" ||
    !/^[A-Za-z0-9._-]{3,32}$/.test(username.trim())
  ) {
    return NextResponse.json(
      { error: "اسم المستخدم يجب أن يكون من 3 إلى 32 حرفًا إنجليزيًا أو رقمًا أو نقطة أو شرطة." },
      { status: 400 }
    );
  }

  if (typeof password !== "string" || password.length < 12) {
    return NextResponse.json({ error: "كلمة المرور يجب ألا تقل عن 12 حرفًا." }, { status: 400 });
  }

  if (new TextEncoder().encode(password).byteLength > 72) {
    return NextResponse.json({ error: "كلمة المرور طويلة جدًا؛ الحد الأقصى 72 بايتًا." }, { status: 400 });
  }

  const cleanUsername = username.trim();
  const usernameKey = normalizeUsername(cleanUsername);
  if (usernameKey === normalizeUsername(process.env.ADMIN_USERNAME ?? "")) {
    return NextResponse.json({ error: "اسم المستخدم مستخدم بالفعل" }, { status: 409 });
  }

  const users = await getUsersCollection();
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await users.insertOne({
      username: cleanUsername,
      usernameKey,
      passwordHash,
      createdAt: new Date(),
    });
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return NextResponse.json({ error: "اسم المستخدم مستخدم بالفعل" }, { status: 409 });
    }
    throw error;
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
