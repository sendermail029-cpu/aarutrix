import { NextResponse } from "next/server";
import { execute } from "@/lib/db";

export const runtime = "nodejs";
const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (s(b.website, 10)) return NextResponse.json({ ok: true }); // bot honeypot
    const name = s(b.name, 120);
    const phone = s(b.phone, 20).replace(/\D/g, "");
    const email = s(b.email, 120);
    const message = s(b.message, 3000);
    if (!name || !message) return NextResponse.json({ error: "Please enter your name and message." }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });

    await execute("INSERT INTO enquiries (name, email, phone, branch, subject, message) VALUES (?,?,?,?,?,?)", [
      name, email, phone, s(b.branch, 60), s(b.subject, 200), message,
    ]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("contact", e);
    return NextResponse.json({ error: "Could not send your message. Please call us instead." }, { status: 500 });
  }
}
