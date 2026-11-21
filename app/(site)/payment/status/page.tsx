import Link from "next/link";
import type { Metadata } from "next";
import { query } from "@/lib/db";
import { inr } from "@/lib/courses";
import { parsePlan } from "@/lib/terms";
import { site, formatPhone, telLink } from "@/lib/site";
import { CheckIcon, CloseIcon, ClockIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment Status", robots: { index: false } };

type Order = {
  order_id: string;
  course_title: string;
  amount: number;
  first_name: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  ap_transaction_id: string | null;
  gateway_message: string | null;
  updated_at: string;
  payment_type: string;
  term_no: number | null;
  enrollment_id: string | null;
  term_plan: string | null;
};

export default async function PaymentStatusPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: orderId } = await searchParams;
  let order: Order | undefined;
  if (orderId) {
    [order] = await query<Order>(
      "SELECT order_id, course_title, amount, first_name, status, ap_transaction_id, gateway_message, updated_at, payment_type, term_no, enrollment_id, term_plan FROM orders WHERE order_id = ? LIMIT 1",
      [orderId.slice(0, 25)]
    );
  }

  const view = !order
    ? { tone: "bg-slate-100 text-slate-600", icon: ClockIcon, title: "Order not found", text: "We couldn't find this payment. If money was debited, please contact us with your bank reference." }
    : order.status === "SUCCESS"
    ? { tone: "bg-green-100 text-green-700", icon: CheckIcon, title: "Payment successful!", text: order.payment_type === "CUSTOM"
        ? `Thank you, ${order.first_name}. We have received your payment. Our team will adjust it against your fees and contact you if needed.`
        : `Thank you, ${order.first_name}. Your enrollment is confirmed. Our team will call you within 24 hours with batch details.` }
    : order.status === "FAILED"
    ? { tone: "bg-red-100 text-red-700", icon: CloseIcon, title: "Payment failed", text: "Your payment could not be completed. If any amount was debited, it will be auto-reversed by your bank in 5–7 working days." }
    : { tone: "bg-amber-100 text-amber-700", icon: ClockIcon, title: "Payment pending", text: "Your payment is being processed. We'll update you once the bank confirms it." };
  const Icon = view.icon;
  const isTerm = order?.payment_type === "TERM" && order.term_no;
  const plan = parsePlan(order?.term_plan);
  const nextTerm = isTerm && order!.term_no! < plan.length ? order!.term_no! + 1 : null;

  return (
    <section className="container-x py-16 md:py-24">
      <div className="card mx-auto max-w-xl p-8 text-center">
        <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${view.tone}`}><Icon className="h-8 w-8" /></span>
        <h1 className="mt-5 text-2xl md:text-3xl">{view.title}</h1>
        <p className="mt-3 text-slate-600">{view.text}</p>

        {order && (
          <dl className="mt-8 divide-y divide-slate-100 rounded-2xl border border-slate-200 text-left text-sm">
            <Row k="Order ID" v={order.order_id} />
            <Row k="Course" v={order.course_title} />
            <Row k="Payment" v={isTerm ? `Term ${order.term_no} of ${plan.length}` : order.payment_type === "CUSTOM" ? "Fee payment (custom amount)" : "Full fee"} />
            <Row k="Amount" v={inr(Number(order.amount))} />
            {order.ap_transaction_id && <Row k="Airpay Txn ID" v={order.ap_transaction_id} />}
            <Row k="Status" v={order.status} />
          </dl>
        )}

        {order?.status === "SUCCESS" && isTerm && nextTerm && order.enrollment_id && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p>
              Next: <strong>Term {nextTerm} – {inr(plan[nextTerm - 1])}</strong>, due {site.termDue[nextTerm - 1].toLowerCase()}. Pay it any time from
              the <strong>Term {nextTerm}</strong> button on your course on the <Link href="/courses" className="font-semibold underline">Courses</Link> page, using
              just your name and this mobile number.
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order?.status === "FAILED" ? (
            <Link href="/courses" className="btn-primary">Try again</Link>
          ) : (
            <Link href="/courses" className="btn-primary">Browse courses</Link>
          )}
          <Link href="/contact" className="btn-outline">Contact support</Link>
        </div>
        <p className="mt-6 text-xs text-slate-500">
          Need help? Call <a href={telLink(site.phones[0])} className="font-semibold">{formatPhone(site.phones[0])}</a> or email{" "}
          <a href={`mailto:${site.email}`} className="font-semibold">{site.email}</a> with your Order ID.
        </p>
      </div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-3">
      <dt className="text-slate-500">{k}</dt>
      <dd className="text-right font-semibold text-slate-900">{v}</dd>
    </div>
  );
}
