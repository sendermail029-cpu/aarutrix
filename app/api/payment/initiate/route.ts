import { NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { getCourseBySlug, finalPrice, termPlan } from "@/lib/courses";
import { buildPaymentForm, newOrderId, paymentError } from "@/lib/airpay";
import { getCurrentUser } from "@/lib/user-auth";

export const runtime = "nodejs";

const str = (v: unknown, max = 100) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please log in to pay.", login: true }, { status: 401 });
    const body = await req.json();
    // Name: either one "name" field (quick Pay pop-up) or firstName + lastName (full enroll page).
    let firstName = str(body.firstName, 50);
    let lastName = str(body.lastName, 50);
    if (!firstName && body.name) {
      const parts = str(body.name, 100).split(/\s+/);
      firstName = (parts.shift() || "").slice(0, 50);
      lastName = parts.join(" ").slice(0, 50);
    }
    if (!firstName) {
      const parts = user.name.split(/\s+/);
      firstName = (parts.shift() || "").slice(0, 50);
      lastName = parts.join(" ").slice(0, 50);
    }
    const email = str(body.email, 50) || user.email.slice(0, 50);
    const phone = (str(body.phone, 15) || user.phone).replace(/\D/g, "");
    const address = str(body.address, 50);
    const city = str(body.city, 50);
    const state = str(body.state, 50);
    const pincode = str(body.pincode, 6).replace(/\D/g, "");
    const branch = str(body.branch, 60);

    if (firstName.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    // Email is optional (quick Pay pop-up asks only name + mobile) but must be valid if given.
    if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length < 6))
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    // Address fields are optional too, but must be valid if given.
    if (pincode && !/^\d{6}$/.test(pincode)) return NextResponse.json({ error: "Please enter a valid 6-digit PIN code." }, { status: 400 });
    if (!body.agree) return NextResponse.json({ error: "Please accept the terms to continue." }, { status: 400 });

    // Price is ALWAYS taken from the database – never from the browser.
    const course = await getCourseBySlug(str(body.slug, 140));
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    const fullFee = finalPrice(course);
    if (!(fullFee > 0)) return NextResponse.json({ error: "This course is not available for online payment." }, { status: 400 });

    // Payment option: full fee, or Term 1 of a 3-term plan (amounts always from the database).
    const wantsTerms = body.plan === "term";
    const plan = termPlan(course);
    if (wantsTerms && !plan) return NextResponse.json({ error: "Term payment is not available for this course." }, { status: 400 });
    const amount = wantsTerms && plan ? plan[0] : fullFee;

    const orderId = newOrderId();
    // Build the gateway form first (fails fast if Airpay keys are missing), then save the order.
    const form = buildPaymentForm({
      orderId,
      amount,
      uid: phone,
      buyer: { email, phone, firstName, lastName, address, city, state, country: "India", pincode },
    });
    await execute(
      `INSERT INTO orders (order_id, course_id, course_title, amount, first_name, last_name, email, phone, address, city, state, pincode, preferred_branch,
         user_id, payment_type, term_no, enrollment_id, term_plan)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        orderId, course.id, course.title, amount, firstName, lastName, email, phone, address, city, state, pincode, branch,
        user.id,
        wantsTerms ? "TERM" : "FULL",
        wantsTerms ? 1 : null,
        wantsTerms ? orderId : null,
        wantsTerms && plan ? plan.map((t) => t.toFixed(2)).join(",") : null,
      ]
    );

    return NextResponse.json(form);
  } catch (e) {
    console.error("payment/initiate", e);
    const pe = paymentError(e);
    return NextResponse.json({ error: pe.message }, { status: pe.status });
  }
}
