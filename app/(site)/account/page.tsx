import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/user-auth";
import { findUserEnrollments } from "@/lib/terms";
import { getCourseById, inr } from "@/lib/courses";
import { site } from "@/lib/site";
import AccountForms, { LogoutButton } from "@/components/AccountForms";
import PayNowButton from "@/components/PayNowButton";
import { CheckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Account", robots: { index: false } };

type Order = {
  order_id: string; course_id: number | null; course_title: string; amount: number; status: string; payment_type: string;
  term_no: number | null; ap_transaction_id: string | null; payment_mode: string | null; created_at: string;
};

const typeLabel = (o: Order) => (o.payment_type === "TERM" ? `Term ${o.term_no}` : o.payment_type === "CUSTOM" ? "Fee payment" : "Full fee");
const statusCls: Record<string, string> = {
  SUCCESS: "bg-green-100 text-green-700", PENDING: "bg-amber-100 text-amber-700", FAILED: "bg-red-100 text-red-700",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const orders = await query<Order>(
    `SELECT order_id, course_id, course_title, amount, status, payment_type, term_no, ap_transaction_id, payment_mode, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`,
    [user.id]
  );
  const paidTotal = orders.filter((o) => o.status === "SUCCESS").reduce((s, o) => s + Number(o.amount), 0);
  const fullPaid = orders.filter((o) => o.status === "SUCCESS" && o.payment_type === "FULL");
  const enrollments = await findUserEnrollments(user.id, user.phone, user.name);
  const termCourses = await Promise.all(
    enrollments.map(async (e) => ({ e, course: e.first.course_id ? await getCourseById(e.first.course_id) : null }))
  );
  const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <section className="bg-slate-50 py-10 md:py-14">
      <div className="container-x space-y-8">
        {/* header */}
        <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          {user.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-700 text-xl font-bold text-white">{initials}</span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl">Hello, {user.name.split(" ")[0]}</h1>
            <p className="truncate text-sm text-slate-600">{user.email}{user.phone ? ` · +91 ${user.phone}` : ""}</p>
          </div>
          <div className="flex gap-6 text-sm">
            <div><p className="text-slate-500">Total paid</p><p className="text-xl font-extrabold text-slate-900">{inr(paidTotal)}</p></div>
            <div><p className="text-slate-500">Payments</p><p className="text-xl font-extrabold text-slate-900">{orders.filter((o) => o.status === "SUCCESS").length}</p></div>
          </div>
          <LogoutButton />
        </div>

        {!user.phone && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Please add your mobile number in <a href="#settings" className="font-semibold underline">Account settings</a> before paying, so our team can contact you about your batch.
          </p>
        )}

        {/* my courses */}
        <div id="courses">
          <h2 className="text-xl">My courses</h2>
          {fullPaid.length === 0 && termCourses.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-white p-6 text-sm text-slate-600">
              No courses yet. <Link href="/courses" className="font-semibold text-brand-700">Browse courses</Link> and pay the full fee or Term 1 to enrol.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {fullPaid.map((o) => (
                <div key={o.order_id} className="card p-5">
                  <p className="font-bold text-slate-900">{o.course_title}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-green-700"><CheckIcon className="h-4 w-4" /> Full fee paid · {inr(Number(o.amount))}</p>
                  <p className="mt-1 text-xs text-slate-500">Order {o.order_id}</p>
                </div>
              ))}
              {termCourses.map(({ e, course }) => (
                <div key={e.first.order_id} className="card p-5">
                  <p className="font-bold text-slate-900">{e.first.course_title}</p>
                  <ol className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    {e.terms.map((t) => (
                      <li key={t.no} className={`rounded-xl border p-2 ${t.paid ? "border-green-200 bg-green-50" : e.next?.no === t.no ? "border-amber-300 bg-amber-50" : "border-slate-200"}`}>
                        <span className="block font-semibold text-slate-700">Term {t.no}</span>
                        <span className="block font-bold text-slate-900">{inr(t.amount)}</span>
                        <span className={`block ${t.paid ? "text-green-700" : e.next?.no === t.no ? "text-amber-700" : "text-slate-400"}`}>{t.paid ? "Paid ✓" : e.next?.no === t.no ? "Due" : "Upcoming"}</span>
                      </li>
                    ))}
                  </ol>
                  {e.next && course ? (
                    <div className="mt-4">
                      <PayNowButton
                        onlyTerm={e.next.no}
                        className="btn-primary w-full py-2.5 text-sm"
                        slug={course.slug}
                        title={course.title}
                        fee={e.terms.reduce((s, t) => s + t.amount, 0)}
                        terms={e.terms.map((t) => t.amount)}
                        due={site.termDue}
                        branches={site.offices.map((x) => x.city)}
                      />
                      <p className="mt-1.5 text-center text-[11px] text-slate-500">Due {site.termDue[e.next.no - 1].toLowerCase()}</p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm font-semibold text-green-700">All terms paid. Thank you!</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* payment history */}
        <div id="payments">
          <h2 className="text-xl">Payment history</h2>
          {orders.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-white p-6 text-sm text-slate-600">No payments yet.</p>
          ) : (
            <div className="card mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr><th className="p-3">Date</th><th className="p-3">Course</th><th className="p-3">Payment</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Order ID</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.order_id}>
                      <td className="whitespace-nowrap p-3 text-slate-600">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</td>
                      <td className="p-3 font-medium text-slate-900">{o.course_title}</td>
                      <td className="p-3">{typeLabel(o)}</td>
                      <td className="p-3 font-semibold">{inr(Number(o.amount))}</td>
                      <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${statusCls[o.status] ?? "bg-slate-100"}`}>{o.status}</span></td>
                      <td className="p-3"><Link href={`/payment/status?order=${o.order_id}`} className="font-mono text-xs text-brand-700 hover:underline">{o.order_id}</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* settings */}
        <div id="settings">
          <h2 className="text-xl">Account settings</h2>
          <div className="mt-4">
            <AccountForms name={user.name} email={user.email} phone={user.phone} hasPassword={Boolean(user.has_password)} />
          </div>
        </div>
      </div>
    </section>
  );
}
