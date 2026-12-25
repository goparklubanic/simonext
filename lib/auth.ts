import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { compare, hash } from "bcryptjs";
import { queryOne } from "./db";
import { SESSION_COOKIE } from "./auth-cookie-name";
import { HttpError } from "./http-error";

export { SESSION_COOKIE };

/**
 * Auth sesi berbasis cookie bertanda tangan HMAC (setara sesi Laravel:
 * login email+password -> sesi -> redirect /renstra/jelajah).
 * Password diverifikasi terhadap hash bcrypt di tabel `users`
 * (format $2y$ Laravel dinormalisasi ke $2b$ agar terbaca bcryptjs).
 */

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 hari

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: string | null;
}

interface TokenPayload {
  uid: number;
  name: string;
  role: string | null;
  exp: number;
}

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET belum diatur di .env.local");
  return s;
}

function sign(payloadB64: string): string {
  return createHmac("sha256", secret()).update(payloadB64).digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const payload: TokenPayload = {
    uid: user.id,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${payloadB64}.${sign(payloadB64)}`;
}

export function verifySessionToken(token: string | undefined | null): TokenPayload | null {
  if (!token) return null;
  const [payloadB64, signature] = token.split(".");
  if (!payloadB64 || !signature) return null;
  const expected = sign(payloadB64);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as TokenPayload;
    if (!payload.uid || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Pengguna saat ini: verifikasi token, lalu muat ulang baris `users` (menolak sesi user terhapus). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const payload = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const row = await queryOne<SessionUser>(
    "SELECT id, name, email, role FROM users WHERE id = $1",
    [payload.uid],
  );
  return row ? { ...row, id: Number(row.id) } : null;
}

/** Verifikasi password terhadap hash bcrypt Laravel ($2y$ -> $2b$). */
export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  const normalized = stored.startsWith("$2y$") ? `$2b$${stored.slice(4)}` : stored;
  return compare(plain, normalized);
}

export async function hashPassword(plain: string): Promise<string> {
  return hash(plain, 10);
}

export const USER_ROLES = ["kadin", "kabid", "kasi", "staff", "walidata"] as const;

/** Untuk Route Handler: lempar HttpError(401) bila belum login. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Unauthenticated.");
  return user;
}

/** Untuk Route Handler: padanan middleware Laravel `role:...` / `admin`. */
export async function requireRole(...roles: string[]): Promise<SessionUser> {
  const user = await requireUser();
  if (roles.length > 0 && !roles.includes(user.role ?? "")) {
    throw new HttpError(403, "Anda tidak memiliki akses ke halaman ini.");
  }
  return user;
}
