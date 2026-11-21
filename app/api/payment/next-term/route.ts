import { NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { buildPaymentForm, newOrderId } from "@/lib/airpay";
import { findEnrollments, getEnrollment } from "@/lib/terms";
import { getCourseBySlug } from "@/lib/courses";

export const runtime = "nodejs";

/**
 * Pay Term 2 / Term 3 of an existing enrollment, identified by the registered mobile number + name.
 * Body: { phone, name, slug?, enrollmentId?, term?, action: "lookup" | "pay" }
 *  - slug         → limit the search to that course (used by the course-card buttons)
 *  - enrollmentId → pick one enrollment when the student has several (sent by the Pay Fees page, never typed by the student)
 *  - term         → the term button the student clicked; terms must be paid in order
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const phone = String(body.phone || "").replace(/\D/g, "").slice(-10);
    const name = String(body.name || "").trim().slice(0, 100);
    if (phone.length !== 10 || !name)
      return NextResponse.json({ error: "Enter your name and the 10-digit mobile number used when you paid Term 1." }, { status: 400 });

    let courseId: number | undefined;
    if (body.slug) {
      const course = await getCourseBySlug(String(body.slug).slice(0, 140));
      courseId = course?.id;
    }
    let list = await findEnrollments(phone, name, courseId);
    if (body.enrollmentId) list = list.filter((e) => e.first.order_id === String(body.enrollmentId).slice(0, 25));
    if (!list.length)
      return NextResponse.json(
        { error: `No term-payment enrolment found for this mobile number and name${courseId ? " in this course" : ""}. Use the same details you gave for Term 1.` },
        { status: 404 }
      );

    const summaries = list.map((e) => ({
      enrollmentId: e.first.order_id,
      course: e.first.course_title,
      student: `${e.first.first_name} ${e.first.last_name}`.trim(),
      terms: e.terms.map(({ no, amount, paid }) => ({ no, amount, paid })),
      next: e.next ? { no: e.next.no, amount: e.next.amount } : null,
    }));
    if (body.action !== "pay") return NextResponse.json({ enrollments: summaries });

    // Pay: prefer an enrollment that still has a term due.
    const e = (await getEnrollment(list.find((x) => x.next)?.first.order_id ?? list[0].first.order_id))!;
    if (!e.next) return NextResponse.json({ error: "All terms for this enrolment are already paid. Thank you!" }, { status: 400 });
    const wanted = Number(body.term) || 0;
    if (wanted && wanted !== e.next.no) {
      const msg = e.terms.find((t) => t.no === wanted)?.paid
        ? `Term ${wanted} is already paid. Your next due payment is Term ${e.next.no}.`
        : `Please pay Term ${e.next.no} first. Terms are paid in order.`;
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const b = e.first;
    const orderId = newOrderId();
    const form = buildPaymentForm({
      orderId,
      amount: e.next.amount,
      uid: phone,
      buyer: {
        email: b.email, phone: b.phone, firstName: b.first_name, lastName: b.last_name, address: b.address,
        city: b.city, state: b.state, country: "India", pincode: b.pincode,
      },
    });
    await execute(
      `INSERT INTO orders (order_id, course_id, course_title, amount, first_name, last_name, email, phone, address, city, state, pincode, preferred_branch,
         payment_type, term_no, enrollment_id, term_plan)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'TERM',?,?,?)`,
      [
        orderId, b.course_id, b.course_title, e.next.amount, b.first_name, b.last_name, b.email, b.phone, b.address, b.city, b.state,
        b.pincode, b.preferred_branch, e.next.no, b.order_id, b.term_plan,
      ]
    );
    return NextResponse.json(form);
  } catch (err) {
    console.error("payment/next-term", err);
    return NextResponse.json({ error: "Unable to start payment right now. Please try again or call us." }, { status: 500 });
  }
}
