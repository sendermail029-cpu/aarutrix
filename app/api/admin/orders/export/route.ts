import { query } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin";
import { buildOrderFilter } from "@/lib/order-filter";

export const runtime = "nodejs";

type Row = {
  created_at: Date; order_id: string; ap_transaction_id: string | null; status: string; amount: number; payment_type: string;
  term_no: number | null; enrollment_id: string | null; course_title: string; first_name: string; last_name: string; phone: string;
  email: string; city: string; preferred_branch: string; payment_mode: string | null; gateway_message: string | null;
};

const cell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // quote, and neutralise values Excel would treat as formulas
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

/** CSV download of the admin Payments list (same filters as the page). Opens in Excel. */
export async function GET(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const { where, params } = buildOrderFilter(sp);
  const rows = await query<Row>(
    `SELECT created_at, order_id, ap_transaction_id, status, amount, payment_type, term_no, enrollment_id, course_title,
            first_name, last_name, phone, email, city, preferred_branch, payment_mode, gateway_message
       FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 20000`,
    params
  );
  const header = ["Date (IST)", "Order ID", "Airpay Txn ID", "Status", "Amount (INR)", "Payment", "Enrollment ID", "Course / purpose",
    "Student name", "Mobile", "Email", "City", "Branch", "Mode", "Gateway message"];
  const lines = rows.map((r) =>
    [
      new Date(r.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      r.order_id, r.ap_transaction_id, r.status, Number(r.amount).toFixed(2),
      r.payment_type === "TERM" ? `Term ${r.term_no}` : r.payment_type === "CUSTOM" ? "Custom amount" : "Full fee",
      r.enrollment_id, r.course_title, `${r.first_name} ${r.last_name}`.trim(), r.phone, r.email, r.city, r.preferred_branch,
      r.payment_mode, r.gateway_message,
    ].map(cell).join(",")
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="aarutrix-payments-${stamp}.csv"` },
  });
}
