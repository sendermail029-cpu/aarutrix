import { query } from "./db";

/**
 * Term (instalment) payments.
 * - Term 1 is paid at enrolment. Its order_id becomes the student's Enrollment ID (stored in enrollment_id on every term order).
 * - The term amounts are locked at enrolment in term_plan ("40000.00,30000.00,30000.00"), so later fee changes don't affect the student.
 */

export type EnrollmentOrder = {
  order_id: string;
  course_id: number | null;
  course_title: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  preferred_branch: string;
  term_plan: string | null;
};

export const parsePlan = (s: string | null | undefined) =>
  (s || "")
    .split(",")
    .map(Number)
    .filter((n) => n > 0);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Finds a student's term-payment enrollments by registered mobile number + name (first name is enough,
 * e.g. "Ravi" or "Ravi Kumar"), optionally limited to one course. Newest first.
 */
export async function findEnrollments(phone: string, name: string, courseId?: number) {
  const rows = await query<{ order_id: string; first_name: string }>(
    `SELECT order_id, first_name FROM orders
      WHERE phone = ? AND payment_type = 'TERM' AND term_no = 1 AND status = 'SUCCESS' ${courseId ? "AND course_id = ?" : ""}
      ORDER BY created_at DESC LIMIT 20`,
    courseId ? [phone, courseId] : [phone]
  );
  const given = norm(name).split(" ")[0];
  const matches = rows.filter((r) => given && norm(r.first_name).split(" ")[0] === given);
  const result = [];
  for (const m of matches) {
    const e = await getEnrollment(m.order_id);
    if (e) result.push(e);
  }
  return result;
}

/**
 * A signed-in student's term enrollments: those paid from their account, plus older ones
 * (made before accounts existed) that match their mobile number and name. Newest first, no duplicates.
 */
export async function findUserEnrollments(userId: number, phone: string, name: string, courseId?: number) {
  const own = await query<{ order_id: string }>(
    `SELECT order_id FROM orders
      WHERE user_id = ? AND payment_type = 'TERM' AND term_no = 1 AND status = 'SUCCESS' ${courseId ? "AND course_id = ?" : ""}
      ORDER BY created_at DESC LIMIT 20`,
    courseId ? [userId, courseId] : [userId]
  );
  const result = [];
  const seen = new Set<string>();
  for (const r of own) {
    const e = await getEnrollment(r.order_id);
    if (e) { result.push(e); seen.add(r.order_id); }
  }
  if (phone && name) {
    for (const e of await findEnrollments(phone, name, courseId)) {
      if (!seen.has(e.first.order_id)) { result.push(e); seen.add(e.first.order_id); }
    }
  }
  return result;
}

/** Loads an enrollment (by Enrollment ID = Term 1 order id) with the list of terms paid so far. */
export async function getEnrollment(enrollmentId: string) {
  const [first] = await query<EnrollmentOrder>(
    `SELECT order_id, course_id, course_title, first_name, last_name, email, phone, address, city, state, pincode, preferred_branch, term_plan
       FROM orders WHERE order_id = ? AND payment_type = 'TERM' AND term_no = 1 AND status = 'SUCCESS' LIMIT 1`,
    [enrollmentId]
  );
  if (!first) return null;
  const plan = parsePlan(first.term_plan);
  const paidRows = await query<{ term_no: number; order_id: string; amount: number; updated_at: string }>(
    "SELECT term_no, order_id, amount, updated_at FROM orders WHERE enrollment_id = ? AND status = 'SUCCESS' ORDER BY term_no",
    [enrollmentId]
  );
  const paid = new Map(paidRows.map((r) => [Number(r.term_no), r]));
  const terms = plan.map((amount, i) => ({
    no: i + 1,
    amount,
    paid: paid.has(i + 1),
    orderId: paid.get(i + 1)?.order_id ?? null,
    paidOn: paid.get(i + 1)?.updated_at ?? null,
  }));
  const next = terms.find((t) => !t.paid) ?? null;
  return { first, terms, next };
}
