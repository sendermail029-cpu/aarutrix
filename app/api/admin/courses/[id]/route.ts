import { NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin";
import { COURSE_COLUMNS, parseCourseInput } from "@/lib/course-input";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  const parsed = parseCourseInput(await req.json());
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    await execute(
      `UPDATE courses SET ${COURSE_COLUMNS.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`,
      [...COURSE_COLUMNS.map((c) => parsed.data[c]), id]
    );
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY")
      return NextResponse.json({ error: "Another course already uses this slug." }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Could not update course" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  await execute("DELETE FROM courses WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
