import Link from "next/link";
import { query } from "@/lib/db";
import { inr } from "@/lib/courses";

export const dynamic = "force-dynamic";

type Row = {
  id: number; name: string; email: string; phone: string; google: number; has_password: number; is_active: number;
  created_at: Date; last_login_at: Date | null; paid_count: number; paid_total: number; pending_count: number;
};

const fmt = (d: Date | null) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—");

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || "").trim().slice(0, 60);
  const where = q ? "WHERE u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?" : "";
  const params = q ? [`%${q}%`, `%${q}%`, `%${q}%`] : [];
  const rows = await query<Row>(
    `SELECT u.id, u.name, u.email, u.phone, (u.google_sub IS NOT NULL) google, (u.password_hash IS NOT NULL) has_password, u.is_active,
            u.created_at, u.last_login_at,
            COALESCE(SUM(o.status = 'SUCCESS'), 0) paid_count,
            COALESCE(SUM(CASE WHEN o.status = 'SUCCESS' THEN o.amount END), 0) paid_total,
            COALESCE(SUM(o.status = 'PENDING'), 0) pending_count
       FROM users u LEFT JOIN orders o ON o.user_id = u.id
       ${where}
      GROUP BY u.id ORDER BY u.created_at DESC LIMIT 500`,
    params
  );
  const [[tot]] = await Promise.all([
    query<{ n: number; paying: number; week: number }>(
      `SELECT COUNT(*) n,
              COALESCE(SUM(EXISTS(SELECT 1 FROM orders o WHERE o.user_id = users.id AND o.status = 'SUCCESS')), 0) paying,
              COALESCE(SUM(created_at >= NOW() - INTERVAL 7 DAY), 0) week
         FROM users`
    ),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl">Students</h1>
          <p className="text-sm text-slate-500">Everyone who created an account on the website, with what they have paid.</p>
        </div>
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Name / email / mobile" className="input w-60 py-2" />
          <button className="btn-outline py-2">Search</button>
          {q && <Link href="/admin/students" className="self-center text-xs font-semibold text-slate-500 hover:underline">Clear</Link>}
        </form>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><p className="text-sm text-slate-500">Registered accounts</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{Number(tot.n)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Accounts with a successful payment</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{Number(tot.paying)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">New in the last 7 days</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{Number(tot.week)}</p></div>
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Student</th><th className="p-3">Mobile</th><th className="p-3">Sign-in</th><th className="p-3">Joined</th>
              <th className="p-3">Last login</th><th className="p-3">Paid</th><th className="p-3 text-right">Total paid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((u) => (
              <tr key={u.id} className="align-top hover:bg-slate-50">
                <td className="p-3">
                  <Link href={`/admin/students/${u.id}`} className="font-semibold text-slate-900 hover:text-brand-700">{u.name}</Link>
                  <p className="text-xs text-slate-500">{u.email}</p>
                  {!u.is_active && <span className="text-xs font-semibold text-red-600">Disabled</span>}
                </td>
                <td className="p-3">{u.phone ? <a href={`tel:+91${u.phone}`} className="text-brand-700">{u.phone}</a> : <span className="text-slate-400">—</span>}</td>
                <td className="p-3 text-xs">
                  {Boolean(u.google) && <span className="mr-1 rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">Google</span>}
                  {Boolean(u.has_password) && <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">Email</span>}
                </td>
                <td className="whitespace-nowrap p-3 text-xs text-slate-500">{fmt(u.created_at)}</td>
                <td className="whitespace-nowrap p-3 text-xs text-slate-500">{fmt(u.last_login_at)}</td>
                <td className="p-3 text-xs">
                  {Number(u.paid_count)} payment{Number(u.paid_count) === 1 ? "" : "s"}
                  {Number(u.pending_count) > 0 && <span className="block text-amber-600">{Number(u.pending_count)} pending</span>}
                </td>
                <td className="p-3 text-right font-bold text-slate-900">{inr(Number(u.paid_total))}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="p-8 text-center text-slate-500">{q ? "No students match your search." : "No student accounts yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
