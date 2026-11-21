import fs from "fs/promises";
import path from "path";
import { query } from "@/lib/db";

export const runtime = "nodejs";

const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const CACHE = { "Cache-Control": "public, max-age=31536000, immutable" };

// Serves images uploaded from the admin panel. Stored in the database; older images saved on disk still work.
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-z0-9-]+\.(jpg|png|webp)$/i.test(name)) return new Response("Not found", { status: 404 });
  try {
    const [row] = await query<{ mime: string; data: Buffer }>("SELECT mime, data FROM uploads WHERE name = ? LIMIT 1", [name]);
    if (row) return new Response(new Uint8Array(row.data), { headers: { "Content-Type": row.mime, ...CACHE } });
  } catch (e) {
    console.error("uploads", e);
  }
  try {
    const buf = await fs.readFile(path.join(process.cwd(), "storage", "uploads", name));
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": MIME[name.split(".").pop()!.toLowerCase()], ...CACHE } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
