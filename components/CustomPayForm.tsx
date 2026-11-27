"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type PaymentForm = { action: string; fields: Record<string, string> };

const rupees = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);

/** Pay Fees page: name + mobile + any amount → Airpay. */
export default function CustomPayForm({ courses, me }: { courses: { id: number; title: string }[]; me: { name: string; email: string; phone: string } }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState<PaymentForm | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const amt = Number(amount);
  const valid = /^\d+(\.\d{1,2})?$/.test(amount) && amt >= 1;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (!data.agree) return setError("Please accept the Terms, Privacy and Refund policies to continue.");
    if (!valid) return setError("Please enter an amount of ₹1 or more.");
    setLoading(true);
    try {
      const res = await fetch("/api/payment/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, amount }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not start payment");
      setPayment(json);
      setTimeout(() => formRef.current?.submit(), 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:col-span-2">Paying as <strong className="text-slate-900">{me.name}</strong> · {me.email}</p>
        <div>
          <label className="label" htmlFor="cp-name">Your name *</label>
          <input id="cp-name" name="name" required minLength={2} maxLength={100} className="input" autoComplete="name" placeholder="e.g. Ravi Kumar" defaultValue={me.name} />
        </div>
        <div>
          <label className="label" htmlFor="cp-phone">Mobile number *</label>
          <input id="cp-phone" name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit Indian mobile number" className="input" autoComplete="tel-national" placeholder="10-digit mobile" defaultValue={me.phone} />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="cp-amount">Amount to pay (₹) *</label>
          <div className="flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
            <span className="pl-4 text-2xl font-bold text-slate-400">₹</span>
            <input
              id="cp-amount"
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").replace(/(\.\d{2}).+/, "$1"))}
              className="w-full rounded-xl border-0 bg-transparent px-3 py-3 text-2xl font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none"
              placeholder="0"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[1000, 5000, 10000, 15000, 20000, 25000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAmount(String(v))}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${amount === String(v) ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:border-brand-600"}`}
              >
                ₹{v.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="cp-course">Payment for (optional)</label>
          <select id="cp-course" name="courseId" className="input" defaultValue="">
            <option value="">Other / general fee payment</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>

        <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600 sm:col-span-2">
          <input type="checkbox" name="agree" value="1" defaultChecked className="mt-0.5 h-4 w-4" />
          <span>
            I agree to the <Link href="/terms-and-conditions" target="_blank" className="font-semibold text-brand-700 underline">Terms</Link>,{" "}
            <Link href="/privacy-policy" target="_blank" className="font-semibold text-brand-700 underline">Privacy Policy</Link> and{" "}
            <Link href="/refund-policy" target="_blank" className="font-semibold text-brand-700 underline">Refund Policy</Link>.
          </span>
        </label>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary text-base sm:col-span-2">
          {loading ? "Opening secure payment…" : valid ? `Pay ${rupees(amt)} securely` : "Pay securely"}
        </button>
        <p className="text-center text-[11px] text-slate-500 sm:col-span-2">Secure payment by Airpay · UPI · Cards · Net Banking</p>
      </form>

      {payment && (
        <form ref={formRef} action={payment.action} method="POST" className="hidden">
          {Object.entries(payment.fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
      )}
    </>
  );
}
