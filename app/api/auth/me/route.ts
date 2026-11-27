import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/user-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The signed-in student (used by pay pop-ups to pre-fill details), or { user: null }. */
export async function GET() {
  const u = await getCurrentUser();
  return NextResponse.json(
    { user: u ? { id: u.id, name: u.name, email: u.email, phone: u.phone } : null },
    { headers: { "Cache-Control": "no-store" } }
  );
}
