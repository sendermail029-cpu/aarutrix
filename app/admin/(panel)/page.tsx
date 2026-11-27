import Link from "next/link";
import { query } from "@/lib/db";
import { inr } from "@/lib/courses";
import StatusBadge from "@/components/admin/StatusBadge";

type RecentOrder = { order_id: string; course_title: string; first_name: string; last_name: string; amount: number; status: string; created_at: string };

export default async function DashboardPage() {
  const [[c], [o], [e], recent, [us]] = await Promise.all([
    query<{ total: number; published: number }>("SELECT COUNT(*) total, COALESCE(SUM(is_published),0) published FROM courses"),
    query<{ paid: number; revenue: number; pending: number }>(
      "SELECT COALESCE(SUM(status='SUCCESS' AND (payment_type = 'FULL' OR term_no = 1)),0) paid, COALESCE(SUM(CASE WHEN status='SUCCESS' THEN amount END),0) revenue, COALESCE(SUM(status='PENDING'),0) pending FROM orders"
    ),
    query<{ unread: number }>("SELECT COUNT(*) unread FROM enquiries WHERE is_read = 0"),
    query<RecentOrder>("SELECT order_id, course_title, first_name, last_name, amount, status, created_at FROM orders ORDER BY created_at DESC LIMIT 8"),
    query<{ n: number }>("SELECT COUNT(*) n FROM users"),
  ]);

  const stats = [
    { label: "Total revenue", value: inr(Number(o.revenue)), href: "/admin/orders?status=SUCCESS" },
    { label: "Paid enrolments", value: String(o.paid), href: "/admin/orders?status=SUCCESS" },
    { label: "Courses (published)", value: `${c.total} (${c.published})`, href: "/admin/courses" },
    { label: "Student accounts", value: String(us.n), href: "/admin/students" },
    { label: "Unread enquiries", value: String(e.unread), href: "/admin/enquiries" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl">Dashboard</h1>
        <Link href="/admin/courses/new" className="btn-primary">+ Add course</Link>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-5 hover:border-brand-300">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{s.value}</p>
          </Link>
        ))}
      </div>
      <div className="card mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <h2 className="text-base">Recent payments</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-brand-700">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="p-3">Order</th><th className="p-3">Student</th><th className="p-3">Course</th><th className="p-3">Amount</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent.map((r) => (
                <tr key={r.order_id}>
                  <td className="p-3 font-mono text-xs">{r.order_id}</td>
                  <td className="p-3">{r.first_name} {r.last_name}</td>
                  <td className="p-3">{r.course_title}</td>
                  <td className="p-3 font-semibold">{inr(Number(r.amount))}</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
              {!recent.length && <tr><td colSpan={5} className="p-6 text-center text-slate-500">No payments yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
