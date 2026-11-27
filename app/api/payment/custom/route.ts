import { NextResponse } from "next/server";
import { execute, query } from "@/lib/db";
import { buildPaymentForm, newOrderId, paymentError } from "@/lib/airpay";
import { getCurrentUser } from "@/lib/user-auth";

export const runtime = "nodejs";

/** Highest amount accepted in one online payment (safety limit against typing mistakes). */
const MAX_AMOUNT = 1000000; // ₹10,00,000

/**
 * "Pay any amount" (Pay Fees page): name + mobile + amount, optional course it is for.
 * Body: { name, phone, amount, courseId?, agree }
 */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please log in to pay.", login: true }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const parts = String(body.name || user.name).trim().slice(0, 100).split(/\s+/);
    const firstName = (parts.shift() || "").slice(0, 50);
    const lastName = parts.join(" ").slice(0, 50);
    const phone = String(body.phone || user.phone || "").replace(/\D/g, "").slice(-10);
    const amountRaw = String(body.amount ?? "").trim();
    const amount = Math.round(Number(amountRaw) * 100) / 100;

    if (firstName.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    if (!/^\d+(\.\d{1,2})?$/.test(amountRaw) || !(amount >= 1))
      return NextResponse.json({ error: "Please enter an amount of ₹1 or more." }, { status: 400 });
    if (amount > MAX_AMOUNT)
      return NextResponse.json({ error: `The maximum online payment is ₹${MAX_AMOUNT.toLocaleString("en-IN")}. Please contact us for larger amounts.` }, { status: 400 });
    if (!body.agree) return NextResponse.json({ error: "Please accept the terms to continue." }, { status: 400 });

    // Optional: which course this payment is for (only published courses are accepted).
    let courseId: number | null = null;
    let label = "Fee payment";
    const cid = Number(body.courseId) || 0;
    if (cid) {
      const [c] = await query<{ id: number; title: string }>("SELECT id, title FROM courses WHERE id = ? AND is_published = 1 LIMIT 1", [cid]);
      if (c) {
        courseId = c.id;
        label = c.title;
      }
    }

    const orderId = newOrderId();
    const form = buildPaymentForm({
      orderId,
      amount,
      uid: phone,
      buyer: { email: user.email.slice(0, 50), phone, firstName, lastName, address: "", city: "", state: "", country: "India", pincode: "" },
    });
    await execute(
      `INSERT INTO orders (order_id, course_id, course_title, amount, first_name, last_name, email, phone, user_id, payment_type)
       VALUES (?,?,?,?,?,?,?,?,?,'CUSTOM')`,
      [orderId, courseId, label, amount, firstName, lastName, user.email.slice(0, 120), phone, user.id]
    );
    return NextResponse.json(form);
  } catch (err) {
    console.error("payment/custom", err);
    const pe = paymentError(err);
    return NextResponse.json({ error: pe.message }, { status: pe.status });
  }
}
