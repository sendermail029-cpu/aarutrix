import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { execute, query } from "@/lib/db";
import { ADMIN_COOKIE, adminEmails, createAdminToken } from "@/lib/auth";
import { logAdminLogin } from "@/lib/admin-log";
import { USER_COOKIE, createUserToken, googleConfigured, googleRedirectUri, safeNext, touchLogin, userCookieOptions } from "@/lib/user-auth";

export const runtime = "nodejs";

const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

/** Step 2 of Google sign-in: Google sends the visitor back here with a code. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const store = await cookies();
  const next = safeNext(store.get("g_next")?.value);
  const isAdminAttempt = store.get("g_mode")?.value === "admin";
  const fail = (code: string) => {
    const res = NextResponse.redirect(
      isAdminAttempt ? `${url.origin}/admin/login?error=${code}` : `${url.origin}/login?error=${code}&next=${encodeURIComponent(next)}`,
      303
    );
    res.cookies.set("g_state", "", { path: "/", maxAge: 0 });
    res.cookies.set("g_mode", "", { path: "/", maxAge: 0 });
    return res;
  };

  if (!googleConfigured()) return fail("google_off");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state || state !== store.get("g_state")?.value) return fail("google_failed");

  try {
    // Exchange the code for tokens (server to server)
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: googleRedirectUri(url.origin),
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok || !tokens.id_token) return fail("google_failed");

    // Verify Google's signed ID token
    const { payload } = await jwtVerify(tokens.id_token, GOOGLE_JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: process.env.GOOGLE_CLIENT_ID!,
    });
    const sub = String(payload.sub || "");
    const email = String(payload.email || "").toLowerCase();
    if (!sub || !email || payload.email_verified !== true) return fail("google_failed");
    // Admin sign-in: only emails listed in ADMIN_EMAIL get an admin session; no student account is created.
    if (isAdminAttempt) {
      const clear = (r: NextResponse) => { for (const n of ["g_state", "g_mode", "g_next"]) r.cookies.set(n, "", { path: "/", maxAge: 0 }); return r; };
      if (!adminEmails().includes(email)) return clear(NextResponse.redirect(`${url.origin}/admin/login?error=not_admin`, 303));
      await logAdminLogin(email, "google", req);
      const res = clear(NextResponse.redirect(`${url.origin}/admin`, 303));
      res.cookies.set(ADMIN_COOKIE, await createAdminToken(email), {
        httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12,
      });
      return res;
    }

    const name = String(payload.name || email.split("@")[0]).slice(0, 100);
    const picture = typeof payload.picture === "string" ? payload.picture.slice(0, 500) : null;

    // Find by Google id, else link to an existing account with the same (Google-verified) email, else create
    let [u] = await query<{ id: number; is_active: number }>("SELECT id, is_active FROM users WHERE google_sub = ? LIMIT 1", [sub]);
    if (!u) {
      [u] = await query<{ id: number; is_active: number }>("SELECT id, is_active FROM users WHERE email = ? LIMIT 1", [email]);
      if (u) await execute("UPDATE users SET google_sub = ?, avatar_url = COALESCE(avatar_url, ?) WHERE id = ?", [sub, picture, u.id]);
    }
    if (!u) {
      const r = await execute("INSERT INTO users (name, email, google_sub, avatar_url) VALUES (?,?,?,?)", [name, email, sub, picture]);
      u = { id: r.insertId, is_active: 1 };
    }
    if (!u.is_active) return fail("account_disabled");

    await touchLogin(u.id);
    const res = NextResponse.redirect(`${url.origin}${next}`, 303);
    res.cookies.set(USER_COOKIE, await createUserToken(u.id), userCookieOptions);
    res.cookies.set("g_state", "", { path: "/", maxAge: 0 });
    res.cookies.set("g_next", "", { path: "/", maxAge: 0 });
    return res;
  } catch (e) {
    console.error("google callback", e);
    return fail("google_failed");
  }
}
