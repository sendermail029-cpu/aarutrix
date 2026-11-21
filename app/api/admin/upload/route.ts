import { NextResponse } from "next/server";
import crypto from "crypto";
import { execute } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/**
 * Admin image upload. Images are stored in the database (uploads table), not on disk,
 * so they keep working on serverless hosts like Vercel / Netlify where the disk is temporary.
 */
export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const fd = await req.formData();
  const file = fd.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Only JPG, PNG or WEBP images are allowed" }, { status: 400 });
  if (file.size > 3 * 1024 * 1024) return NextResponse.json({ error: "Image must be under 3 MB" }, { status: 400 });

  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  try {
    await execute("INSERT INTO uploads (name, mime, data) VALUES (?, ?, ?)", [name, file.type, Buffer.from(await file.arrayBuffer())]);
  } catch (e) {
    console.error("upload", e);
    return NextResponse.json({ error: "Could not save the image. Please try a smaller image." }, { status: 500 });
  }
  return NextResponse.json({ url: `/api/uploads/${name}` });
}
