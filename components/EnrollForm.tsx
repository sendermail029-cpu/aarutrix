"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type PaymentForm = { action: string; fields: Record<string, string> };
type Plan = { full: number; terms: number[] | null; due: string[] };

const rupees = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function EnrollForm({ slug, branches, plan, me }: { slug: string; branches: string[]; plan: Plan; me: { name: string; email: string; phone: string } }) {
  const [meFirst, ...meRest] = me.name.split(/\s+/);
  const [option, setOption] = useState<"full" | "term">("full");
  const payNow = option === "term" && plan.terms ? plan.terms[0] : plan.full;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState<PaymentForm | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (!data.agree) {
      setError("Please accept the Terms & Conditions and Refund Policy to continue.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/payment/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, slug, plan: option }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not start payment");
      setPayment(json);
      // Submit the hidden form to Airpay on next tick
      setTimeout(() => formRef.current?.submit(), 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Student details</h2>
        <div>
          <label className="label" htmlFor="firstName">First name *</label>
          <input id="firstName" name="firstName" required maxLength={50} className="input" autoComplete="given-name" defaultValue={meFirst} />
        </div>
        <div>
          <label className="label" htmlFor="lastName">Last name *</label>
          <input id="lastName" name="lastName" required maxLength={50} className="input" autoComplete="family-name" defaultValue={meRest.join(" ")} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email *</label>
          <input id="email" name="email" type="email" required maxLength={50} className="input" autoComplete="email" defaultValue={me.email} />
        </div>
        <div>
          <label className="label" htmlFor="phone">Mobile number *</label>
          <input id="phone" name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit Indian mobile number" className="input" autoComplete="tel-national" placeholder="10-digit mobile" defaultValue={me.phone} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="address">Address *</label>
          <input id="address" name="address" required minLength={4} maxLength={50} className="input" autoComplete="street-address" />
        </div>
        <div>
          <label className="label" htmlFor="city">City *</label>
          <input id="city" name="city" required maxLength={50} className="input" autoComplete="address-level2" />
        </div>
        <div>
          <label className="label" htmlFor="state">State *</label>
          <input id="state" name="state" required maxLength={50} defaultValue="Andhra Pradesh" className="input" autoComplete="address-level1" />
        </div>
        <div>
          <label className="label" htmlFor="pincode">PIN code *</label>
          <input id="pincode" name="pincode" required pattern="[0-9]{6}" maxLength={6} className="input" autoComplete="postal-code" />
        </div>
        <div>
          <label className="label" htmlFor="branch">Preferred branch *</label>
          <select id="branch" name="branch" required className="input">
            {branches.map((b) => <option key={b}>{b}</option>)}
            <option>Online</option>
          </select>
        </div>
        {plan.terms && (
          <fieldset className="sm:col-span-2">
            <legend className="text-xl font-bold text-slate-900">Payment option</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className={`cursor-pointer rounded-2xl border-2 p-4 transition ${option === "full" ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}>
                <span className="flex items-center gap-2">
                  <input type="radio" name="planChoice" checked={option === "full"} onChange={() => setOption("full")} className="h-4 w-4" />
                  <span className="font-semibold text-slate-900">Pay full fee</span>
                </span>
                <span className="mt-2 block text-2xl font-extrabold text-slate-900">{rupees(plan.full)}</span>
                <span className="block text-xs text-slate-500">One-time payment now</span>
              </label>
              <label className={`cursor-pointer rounded-2xl border-2 p-4 transition ${option === "term" ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}>
                <span className="flex items-center gap-2">
                  <input type="radio" name="planChoice" checked={option === "term"} onChange={() => setOption("term")} className="h-4 w-4" />
                  <span className="font-semibold text-slate-900">Pay in 3 terms</span>
                </span>
                <span className="mt-2 block text-2xl font-extrabold text-slate-900">{rupees(plan.terms[0])} <span className="text-sm font-semibold text-slate-500">now</span></span>
                <span className="block text-xs text-slate-500">Then {rupees(plan.terms[1])} + {rupees(plan.terms[2])} later. No extra charge.</span>
              </label>
            </div>
            {option === "term" && (
              <ol className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 text-sm">
                {plan.terms.map((t, i) => (
                  <li key={i} className="flex items-center justify-between gap-4 px-4 py-3">
                    <span>
                      <span className="font-semibold text-slate-900">Term {i + 1}</span>
                      <span className="block text-xs text-slate-500">{plan.due[i]}</span>
                    </span>
                    <span className={`font-bold ${i === 0 ? "text-brand-700" : "text-slate-700"}`}>{rupees(t)}{i === 0 ? " (pay now)" : ""}</span>
                  </li>
                ))}
              </ol>
            )}
          </fieldset>
        )}
        <label className="flex items-start gap-3 text-sm text-slate-600 sm:col-span-2">
          <input type="checkbox" name="agree" value="1" defaultChecked className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-700" />
          <span>
            I agree to the <Link href="/terms-and-conditions" target="_blank" className="font-semibold text-brand-700 underline">Terms &amp; Conditions</Link>,{" "}
            <Link href="/privacy-policy" target="_blank" className="font-semibold text-brand-700 underline">Privacy Policy</Link> and{" "}
            <Link href="/refund-policy" target="_blank" className="font-semibold text-brand-700 underline">Refund &amp; Cancellation Policy</Link>.
          </span>
        </label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary text-base sm:col-span-2">
          {loading ? "Redirecting to secure payment…" : `Proceed to Pay ${rupees(payNow)}`}
        </button>
      </form>

      {payment && (
        <form ref={formRef} action={payment.action} method="POST" className="hidden">
          {Object.entries(payment.fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
      )}
    </>
  );
}
