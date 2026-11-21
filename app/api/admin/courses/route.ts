import { NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin";
import { COURSE_COLUMNS, parseCourseInput } from "@/lib/course-input";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const parsed = parseCourseInput(await req.json());
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const values = COURSE_COLUMNS.map((c) => parsed.data[c]);
    const r = await execute(
      `INSERT INTO courses (${COURSE_COLUMNS.join(",")}) VALUES (${COURSE_COLUMNS.map(() => "?").join(",")})`,
      values
    );
    return NextResponse.json({ ok: true, id: r.insertId });
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY")
      return NextResponse.json({ error: "Another course already uses this slug. Change the slug." }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Could not save course" }, { status: 500 });
  }
}
