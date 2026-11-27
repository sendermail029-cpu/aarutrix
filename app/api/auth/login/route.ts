import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  USER_COOKIE, createUserToken, rateLimited, safeNext, touchLogin, userCookieOptions, verifyPassword,
} from "@/lib/user-auth";

export const runtime = "nodejs";

/** Log in with email + password. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
  const password = String(b.password || "").slice(0, 100);
  if (rateLimited(`login:${ip}:${email}`, 6))
    return NextResponse.json({ error: "Too many attempts. Please try again in 15 minutes." }, { status: 429 });

  const [u] = await query<{ id: number; password_hash: string | null; google_sub: string | null; is_active: number }>(
    "SELECT id, password_hash, google_sub, is_active FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  if (u && !u.password_hash && u.google_sub)
    return NextResponse.json({ error: "This account uses Google sign-in. Please use Continue with Google." }, { status: 400 });
  if (!u || !u.is_active || !(await verifyPassword(password, u.password_hash)))
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });

  await touchLogin(u.id);
  const res = NextResponse.json({ ok: true, next: safeNext(b.next) });
  res.cookies.set(USER_COOKIE, await createUserToken(u.id), userCookieOptions);
  return res;
}
