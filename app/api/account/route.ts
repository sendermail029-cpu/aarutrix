import { NextResponse } from "next/server";
import { execute, query } from "@/lib/db";
import { getCurrentUser, hashPassword, isMobile, verifyPassword } from "@/lib/user-auth";

export const runtime = "nodejs";

/**
 * Update the signed-in student's account.
 *  { action: "profile", name, phone }
 *  { action: "password", current, next }   (current not needed if the account has no password yet, e.g. Google)
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const b = await req.json().catch(() => ({}));

  if (b.action === "profile") {
    const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 100);
    const phone = String(b.phone || "").replace(/\D/g, "").slice(-10);
    if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    if (!isMobile(phone)) return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    await execute("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone, user.id]);
    return NextResponse.json({ ok: true, message: "Profile saved." });
  }

  if (b.action === "password") {
    const next = String(b.next || "");
    if (next.length < 8 || next.length > 100) return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    const [row] = await query<{ password_hash: string | null }>("SELECT password_hash FROM users WHERE id = ?", [user.id]);
    if (row?.password_hash && !(await verifyPassword(String(b.current || ""), row.password_hash)))
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    await execute("UPDATE users SET password_hash = ? WHERE id = ?", [await hashPassword(next), user.id]);
    return NextResponse.json({ ok: true, message: row?.password_hash ? "Password changed." : "Password set. You can now also log in with email." });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
