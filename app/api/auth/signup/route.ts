import { NextResponse } from "next/server";
import { execute, query } from "@/lib/db";
import {
  USER_COOKIE, createUserToken, hashPassword, isEmail, isMobile, rateLimited, safeNext, touchLogin, userCookieOptions,
} from "@/lib/user-auth";

export const runtime = "nodejs";

/** Create a student account with name, email, mobile and password. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(`signup:${ip}`, 10)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 100);
  const email = String(b.email || "").trim().toLowerCase();
  const phone = String(b.phone || "").replace(/\D/g, "").slice(-10);
  const password = String(b.password || "");

  if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!isMobile(phone)) return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
  if (password.length < 8 || password.length > 100)
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  const [existing] = await query<{ id: number; google_sub: string | null }>("SELECT id, google_sub FROM users WHERE email = ? LIMIT 1", [email]);
  if (existing)
    return NextResponse.json(
      { error: existing.google_sub ? "This email is already registered with Google. Please use Continue with Google." : "An account with this email already exists. Please log in." },
      { status: 409 }
    );

  const r = await execute("INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)", [
    name, email, phone, await hashPassword(password),
  ]);
  await touchLogin(r.insertId);
  const res = NextResponse.json({ ok: true, next: safeNext(b.next) });
  res.cookies.set(USER_COOKIE, await createUserToken(r.insertId), userCookieOptions);
  return res;
}
