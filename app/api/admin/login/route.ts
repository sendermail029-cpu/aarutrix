import { NextResponse } from "next/server";
import crypto from "crypto";
import { ADMIN_COOKIE, adminEmails, createAdminToken } from "@/lib/auth";

export const runtime = "nodejs";

const attempts = new Map<string, { count: number; until: number }>();

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const a = attempts.get(ip);
  if (a && a.count >= 5 && a.until > Date.now()) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  const { email = "", password = "" } = await req.json().catch(() => ({}));
  const allowed = adminEmails();
  const okPass = process.env.ADMIN_PASSWORD || "";
  if (!allowed.length || !okPass) return NextResponse.json({ error: "Admin login is not configured in .env" }, { status: 500 });

  const given = String(email).toLowerCase().trim();
  const okEmail = allowed.find((e) => safeEqual(given, e)) ?? "";
  if (!okEmail || !safeEqual(String(password), okPass)) {
    const next = { count: (a && a.until > Date.now() ? a.count : 0) + 1, until: Date.now() + 15 * 60 * 1000 };
    attempts.set(ip, next);
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  attempts.delete(ip);
  const token = await createAdminToken(okEmail);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}
