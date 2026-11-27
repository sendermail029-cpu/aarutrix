import Link from "next/link";
import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { inr } from "@/lib/courses";
import StatusBadge from "@/components/admin/StatusBadge";

export const dynamic = "force-dynamic";

type U = { id: number; name: string; email: string; phone: string; google: number; has_password: number; is_active: number; created_at: Date; last_login_at: Date | null };
type O = { order_id: string; course_title: string; amount: number; status: string; payment_type: string; term_no: number | null; ap_transaction_id: string | null; payment_mode: string | null; created_at: Date };

const fmt = (d: Date | null) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—");

export default async function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id) || 0;
  const [u] = await query<U>(
    `SELECT id, name, email, phone, (google_sub IS NOT NULL) google, (password_hash IS NOT NULL) has_password, is_active, created_at, last_login_at
       FROM users WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!u) notFound();
  const orders = await query<O>(
    `SELECT order_id, course_title, amount, status, payment_type, term_no, ap_transaction_id, payment_mode, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
    [id]
  );
  const paid = orders.filter((o) => o.status === "SUCCESS");
  const total = paid.reduce((s, o) => s + Number(o.amount), 0);

  return (
    <div>
      <Link href="/admin/students" className="text-sm font-semibold text-brand-700 hover:underline">← All students</Link>
      <div className="card mt-4 grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <h1 className="text-2xl">{u.name}</h1>
          <p className="text-sm text-slate-600">{u.email}</p>
          <p className="text-sm">{u.phone ? <a href={`tel:+91${u.phone}`} className="text-brand-700">+91 {u.phone}</a> : <span className="text-slate-400">No mobile number</span>}</p>
          <p className="mt-2 text-xs text-slate-500">
            Sign-in: {[u.google ? "Google" : "", u.has_password ? "Email + password" : ""].filter(Boolean).join(", ")} · Joined {fmt(u.created_at)} · Last login {fmt(u.last_login_at)}
          </p>
        </div>
        <div><p className="text-sm text-slate-500">Total paid</p><p className="text-2xl font-extrabold text-slate-900">{inr(total)}</p></div>
        <div><p className="text-sm text-slate-500">Successful payments</p><p className="text-2xl font-extrabold text-slate-900">{paid.length}</p></div>
      </div>

      <h2 className="mt-8 text-lg">Payments</h2>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Date</th><th className="p-3">Course</th><th className="p-3">Payment</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Order / Txn</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.order_id}>
                <td className="whitespace-nowrap p-3 text-xs text-slate-500">{fmt(o.created_at)}</td>
                <td className="p-3">{o.course_title}</td>
                <td className="p-3 text-xs">{o.payment_type === "TERM" ? `Term ${o.term_no}` : o.payment_type === "CUSTOM" ? "Custom amount" : "Full fee"}</td>
                <td className="p-3 font-semibold">{inr(Number(o.amount))}</td>
                <td className="p-3"><StatusBadge status={o.status} /></td>
                <td className="p-3 font-mono text-xs">{o.order_id}{o.ap_transaction_id && <span className="block text-slate-500">AP: {o.ap_transaction_id}</span>}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="p-8 text-center text-slate-500">No payments from this account yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
