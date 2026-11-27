import crypto from "crypto";
import { NextResponse } from "next/server";
import { googleConfigured, googleRedirectUri, safeNext } from "@/lib/user-auth";

export const runtime = "nodejs";

/** Step 1 of Google sign-in: send the visitor to Google's consent screen. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const next = safeNext(url.searchParams.get("next"));
  if (!googleConfigured())
    return NextResponse.redirect(`${url.origin}/login?error=google_off&next=${encodeURIComponent(next)}`, 303);

  const state = crypto.randomBytes(16).toString("hex");
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(url.origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, 303);
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 };
  res.cookies.set("g_state", state, opts);
  res.cookies.set("g_next", next, opts);
  res.cookies.set("g_mode", "", { path: "/", maxAge: 0 }); // student sign-in, never admin
  return res;
}
