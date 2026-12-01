import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE_NAME = "alrayan_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export type SessionRole = "manager" | "staff";
export type Session = { username: string; role: SessionRole };

const SESSION_ISSUER = "alrayan-service-center";
const SESSION_AUDIENCE = "alrayan-dashboard";

export function getAuthSecret(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;

  const encodedSecret = new TextEncoder().encode(secret);
  return encodedSecret.byteLength >= 32 ? encodedSecret : null;
}

export function isValidPasswordHash(hash: string): boolean {
  const match = /^\$2[aby]\$(\d{2})\$[./A-Za-z0-9]{53}$/.exec(hash);
  const cost = match ? Number(match[1]) : 0;
  return cost >= 10 && cost <= 31;
}

export async function createSessionToken(username: string, role: SessionRole, secret: Uint8Array) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS)
    .sign(secret);
}

export async function verifySessionToken(token: string, secret: Uint8Array) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });

    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "manager" && payload.role !== "staff")
    ) {
      return null;
    }

    return { username: payload.sub, role: payload.role } satisfies Session;
  } catch {
    return null;
  }
}

export function isSafeRedirectPath(path: string | undefined): path is string {
  return Boolean(path && path.startsWith("/") && !path.startsWith("//") && !path.includes("\\"));
}
