import crypto from "crypto";
import { promisify } from "util";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { query, execute } from "./db";

/**
 * Student accounts: email + password (scrypt hashed) or Google sign-in.
 * Session = signed JWT in an httpOnly cookie, separate from the admin session.
 */
export const USER_COOKIE = "aarutrix_user";
const SESSION_DAYS = 30;

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  google_sub: string | null;
  has_password: number;
  created_at: string;
};

const scrypt = promisify(crypto.scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const [algo, saltHex, keyHex] = stored.split("$");
  if (algo !== "scrypt" || !saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(keyHex, "hex");
  return key.length === expected.length && crypto.timingSafeEqual(key, expected);
}

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET is missing or too short");
  return new TextEncoder().encode(s);
}

export async function createUserToken(userId: number) {
  return new SignJWT({ uid: userId, role: "student" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

export const userCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};

const USER_COLUMNS =
  "id, name, email, phone, avatar_url, google_sub, (password_hash IS NOT NULL) AS has_password, created_at";

export async function getUserById(id: number) {
  const [u] = await query<User>(`SELECT ${USER_COLUMNS} FROM users WHERE id = ? AND is_active = 1 LIMIT 1`, [id]);
  return u ?? null;
}

/** The signed-in student for this request, or null. */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const token = (await cookies()).get(USER_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    if (payload.role !== "student" || typeof payload.uid !== "number") return null;
    return await getUserById(payload.uid);
  } catch {
    return null;
  }
}

export async function touchLogin(userId: number) {
  await execute("UPDATE users SET last_login_at = NOW() WHERE id = ?", [userId]);
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 120;
export const isMobile = (s: string) => /^[6-9]\d{9}$/.test(s);

/** Only allow redirects back into this site after login. */
export const safeNext = (next: unknown) =>
  typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/admin") ? next : "/account";

// ---------- simple in-memory rate limit for login/signup ----------
const attempts = new Map<string, { count: number; until: number }>();
export function rateLimited(key: string, max = 8, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const a = attempts.get(key);
  if (a && a.until > now) {
    a.count++;
    return a.count > max;
  }
  attempts.set(key, { count: 1, until: now + windowMs });
  return false;
}

// ---------- Google sign-in (OAuth 2.0 authorization code flow) ----------
export const googleConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const googleRedirectUri = (origin: string) => `${origin}/api/auth/google/callback`;
