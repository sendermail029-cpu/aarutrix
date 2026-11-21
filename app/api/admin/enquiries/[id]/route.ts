import { NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(_req: Request, { params }: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  await execute("UPDATE enquiries SET is_read = 1 - is_read WHERE id = ?", [Number((await params).id)]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  await execute("DELETE FROM enquiries WHERE id = ?", [Number((await params).id)]);
  return NextResponse.json({ ok: true });
}
