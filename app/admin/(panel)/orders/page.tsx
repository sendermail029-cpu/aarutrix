import Link from "next/link";
import { query } from "@/lib/db";
import { inr } from "@/lib/courses";
import StatusBadge from "@/components/admin/StatusBadge";
import { buildOrderFilter } from "@/lib/order-filter";

type Order = {
  order_id: string; course_title: string; amount: number; first_name: string; last_name: string; email: string; phone: string;
  city: string; preferred_branch: string; status: string; ap_transaction_id: string | null; payment_mode: string | null;
  gateway_message: string | null; created_at: Date; user_id: number | null; payment_type: string; term_no: number | null; enrollment_id: string | null;
  term_plan: string | null;
};

const FILTERS = ["ALL", "SUCCESS", "PENDING", "FAILED"] as const;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const { status, q, from, to, where, params } = buildOrderFilter(sp);
  const orders = await query<Order>(
    `SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 300`,
    params
  );

  // ---- Successful payments summary (respects the date range, ignores the status tab) ----
  const dateWhere: string[] = ["status = 'SUCCESS'"];
  const dateParams: unknown[] = [];
  if (from) { dateWhere.push("created_at >= ?"); dateParams.push(`${from} 00:00:00`); }
  if (to) { dateWhere.push("created_at <= ?"); dateParams.push(`${to} 23:59:59`); }
  const W = `WHERE ${dateWhere.join(" AND ")}`;
  const [[tot], [today], [month], byType, byCourse] = await Promise.all([
    query<{ amt: number; n: number }>(`SELECT COALESCE(SUM(amount),0) amt, COUNT(*) n FROM orders ${W}`, dateParams),
    query<{ amt: number; n: number }>(
      "SELECT COALESCE(SUM(amount),0) amt, COUNT(*) n FROM orders WHERE status='SUCCESS' AND DATE(created_at) = CURDATE()"
    ),
    query<{ amt: number; n: number }>(
      "SELECT COALESCE(SUM(amount),0) amt, COUNT(*) n FROM orders WHERE status='SUCCESS' AND YEAR(created_at)=YEAR(CURDATE()) AND MONTH(created_at)=MONTH(CURDATE())"
    ),
    query<{ payment_type: string; amt: number; n: number }>(`SELECT payment_type, SUM(amount) amt, COUNT(*) n FROM orders ${W} GROUP BY payment_type`, dateParams),
    query<{ course_title: string; amt: number; n: number; full_n: number; term_n: number; custom_n: number }>(
      `SELECT course_title, SUM(amount) amt, COUNT(*) n,
              SUM(payment_type='FULL') full_n, SUM(payment_type='TERM') term_n, SUM(payment_type='CUSTOM') custom_n
         FROM orders ${W} GROUP BY course_title ORDER BY amt DESC`,
      dateParams
    ),
  ]);
  const typeAmt = (t: string) => byType.find((r) => r.payment_type === t) ?? { amt: 0, n: 0 };
  const rangeLabel = from || to ? `${from || "start"} → ${to || "today"}` : "All time";
  const qs = new URLSearchParams(Object.entries({ status: status === "ALL" ? "" : status, q, from, to }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl">Payments</h1>
          <p className="text-sm text-slate-500">All payments made through Airpay, and the money received.</p>
        </div>
        <a href={`/api/admin/orders/export${qs ? `?${qs}` : ""}`} className="btn-outline py-2">⬇ Download CSV</a>
      </div>

      {/* Money received */}
      <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card bg-gradient-to-br from-green-600 to-emerald-700 p-5 text-white">
          <p className="text-sm text-green-100">Total received · {rangeLabel}</p>
          <p className="mt-1 text-3xl font-extrabold">{inr(Number(tot.amt))}</p>
          <p className="text-xs text-green-100">{tot.n} successful payment{Number(tot.n) === 1 ? "" : "s"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">Today</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{inr(Number(today.amt))}</p>
          <p className="text-xs text-slate-500">{today.n} payment{Number(today.n) === 1 ? "" : "s"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">This month</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{inr(Number(month.amt))}</p>
          <p className="text-xs text-slate-500">{month.n} payment{Number(month.n) === 1 ? "" : "s"}</p>
        </div>
        <div className="card space-y-1.5 p-5 text-sm">
          <p className="text-slate-500">By payment type · {rangeLabel}</p>
          {[["FULL", "Full fee"], ["TERM", "Term payments"], ["CUSTOM", "Custom amounts"]].map(([k, label]) => (
            <p key={k} className="flex justify-between gap-2">
              <span className="text-slate-600">{label} <span className="text-slate-400">({typeAmt(k).n})</span></span>
              <span className="font-bold text-slate-900">{inr(Number(typeAmt(k).amt))}</span>
            </p>
          ))}
        </div>
      </section>

      {byCourse.length > 0 && (
        <section className="card mt-4 overflow-x-auto">
          <p className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-900">Received by course · {rangeLabel}</p>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="p-3">Course</th><th className="p-3">Full fee</th><th className="p-3">Term payments</th><th className="p-3">Custom</th><th className="p-3 text-right">Amount received</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {byCourse.map((r) => (
                <tr key={r.course_title}>
                  <td className="p-3 font-medium text-slate-900">{r.course_title}</td>
                  <td className="p-3">{Number(r.full_n)}</td>
                  <td className="p-3">{Number(r.term_n)}</td>
                  <td className="p-3">{Number(r.custom_n)}</td>
                  <td className="p-3 text-right font-bold text-slate-900">{inr(Number(r.amt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const link = new URLSearchParams(Object.entries({ status: f === "ALL" ? "" : f, q, from, to }).filter(([, v]) => v) as [string, string][]).toString();
          return (
            <Link key={f} href={`/admin/orders${link ? `?${link}` : ""}`} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status === f ? "bg-brand-700 text-white" : "bg-white text-slate-700 border border-slate-200"}`}>
              {f}
            </Link>
          );
        })}
        <form className="ml-auto flex flex-wrap items-center gap-2">
          {status !== "ALL" && <input type="hidden" name="status" value={status} />}
          <label className="text-xs text-slate-500">From <input type="date" name="from" defaultValue={from} className="input w-auto py-1.5" /></label>
          <label className="text-xs text-slate-500">To <input type="date" name="to" defaultValue={to} className="input w-auto py-1.5" /></label>
          <input name="q" defaultValue={q} placeholder="Name / phone / Order ID" className="input w-48 py-2" />
          <button className="btn-outline py-2">Apply</button>
          {(q || from || to) && <Link href={`/admin/orders${status !== "ALL" ? `?status=${status}` : ""}`} className="text-xs font-semibold text-slate-500 hover:underline">Clear</Link>}
        </form>
      </div>
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Date</th><th className="p-3">Order / Txn</th><th className="p-3">Student</th>
              <th className="p-3">Course</th><th className="p-3">Payment</th><th className="p-3">Amount</th><th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.order_id} className="align-top">
                <td className="whitespace-nowrap p-3 text-xs text-slate-500">{new Date(o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                <td className="p-3">
                  <p className="font-mono text-xs">{o.order_id}</p>
                  {o.ap_transaction_id && <p className="font-mono text-xs text-slate-500">AP: {o.ap_transaction_id}</p>}
                  {o.payment_mode && <p className="text-xs uppercase text-slate-500">{o.payment_mode}</p>}
                </td>
                <td className="p-3">
                  {o.user_id ? (
                    <Link href={`/admin/students/${o.user_id}`} className="font-semibold text-slate-900 hover:text-brand-700">{o.first_name} {o.last_name} <span className="ml-1 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">Account</span></Link>
                  ) : (
                    <p className="font-semibold text-slate-900">{o.first_name} {o.last_name}</p>
                  )}
                  <p className="text-xs"><a href={`tel:${o.phone}`} className="text-brand-700">{o.phone}</a>{o.email ? ` · ${o.email}` : ""}</p>
                  <p className="text-xs text-slate-500">{o.city}{o.preferred_branch ? ` · Branch: ${o.preferred_branch}` : ""}</p>
                </td>
                <td className="p-3">{o.course_title}</td>
                <td className="whitespace-nowrap p-3">
                  {o.payment_type === "TERM" ? (
                    <>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                        Term {o.term_no} of {(o.term_plan || "").split(",").filter(Boolean).length || 3}
                      </span>
                      {o.enrollment_id && (
                        <Link href={`/admin/orders?q=${o.enrollment_id}`} className="mt-1 block font-mono text-[11px] text-brand-700 hover:underline">
                          Enr: {o.enrollment_id}
                        </Link>
                      )}
                    </>
                  ) : o.payment_type === "CUSTOM" ? (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">Custom amount</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">Full fee</span>
                  )}
                </td>
                <td className="p-3 font-semibold">{inr(Number(o.amount))}</td>
                <td className="p-3">
                  <StatusBadge status={o.status} />
                  {o.gateway_message && <p className="mt-1 max-w-[12rem] text-xs text-slate-500">{o.gateway_message}</p>}
                </td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={7} className="p-8 text-center text-slate-500">No payments found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
