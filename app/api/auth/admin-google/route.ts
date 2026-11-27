import crypto from "crypto";
import { NextResponse } from "next/server";
import { googleConfigured, googleRedirectUri } from "@/lib/user-auth";

export const runtime = "nodejs";

/**
 * Admin "Continue with Google": same Google client and callback as student sign-in,
 * but marked as an admin attempt. The callback only lets in emails listed in ADMIN_EMAIL.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (!googleConfigured()) return NextResponse.redirect(`${url.origin}/admin/login?error=google_off`, 303);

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
  res.cookies.set("g_mode", "admin", opts);
  return res;
}
