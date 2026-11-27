import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE = "aarutrix_admin";

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET is missing or too short");
  return new TextEncoder().encode(s);
}

/** Emails allowed into the admin panel: ADMIN_EMAIL (comma-separated for several admins). */
export function adminEmails() {
  return (process.env.ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Password login is available only when ADMIN_PASSWORD is set. Leave it empty for Google-only admin login. */
export const adminPasswordEnabled = () => (process.env.ADMIN_PASSWORD || "").length > 0;

export async function createAdminToken(email: string) {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
}

export async function verifyAdminToken(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.role === "admin" ? (payload as { email: string; role: string }) : null;
  } catch {
    return null;
  }
}
