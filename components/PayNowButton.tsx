"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type PaymentForm = { action: string; fields: Record<string, string> };
type Choice = { kind: "full" } | { kind: "term"; no: number };
type Props = {
  slug: string;
  title: string;
  fee: number;
  terms: number[] | null;
  due: string[];
  branches: string[];
  /** One small "Pay Now" button (full fee) instead of the full set of options — for compact cards. */
  compact?: boolean;
  className?: string;
  /** Show only one button that pays this term number (used on My Account). */
  onlyTerm?: number;
};

const rupees = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const LockSvg = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
    <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

/**
 * Payment options shown directly on a course card: "Pay full fee" + Term 1 / Term 2 / Term 3 buttons.
 * Each opens a small pop-up asking only what Airpay needs, then goes straight to Airpay.
 *  - Full fee / Term 1 → new enrolment (name, mobile, email)
 *  - Term 2 / Term 3   → existing enrolment (Enrollment ID + mobile)
 */
export default function PayNowButton({ slug, title, fee, terms, due, compact = false, className = "", onlyTerm }: Props) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState<PaymentForm | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Signed-in student: undefined = checking, null = not logged in
  const [me, setMe] = useState<{ name: string; email: string; phone: string } | null | undefined>(undefined);
  const [here, setHere] = useState("/");

  useEffect(() => {
    if (!choice) return;
    setHere(window.location.pathname + window.location.search);
    let alive = true;
    setMe(undefined);
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => alive && setMe(j.user ?? null))
      .catch(() => alive && setMe(null));
    return () => { alive = false; };
  }, [choice]);

  const amount = !choice ? 0 : choice.kind === "full" ? fee : terms?.[choice.no - 1] ?? 0;
  const isNew = choice?.kind === "full" || (choice?.kind === "term" && choice.no === 1);
  const close = () => {
    if (loading) return;
    setChoice(null);
    setError("");
  };

  useEffect(() => {
    if (!choice) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choice, loading]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!choice) return;
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (isNew && !data.agree) return setError("Please accept the Terms, Privacy and Refund policies to continue.");
    setLoading(true);
    try {
      const res = isNew
        ? await fetch("/api/payment/initiate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...data, state: "Andhra Pradesh", slug, plan: choice.kind === "full" ? "full" : "term" }),
          })
        : await fetch("/api/payment/next-term", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug, action: "pay", term: choice.kind === "term" ? choice.no : 0 }),
          });
      const json = await res.json();
      if (res.status === 401 && json.login) { setMe(null); setLoading(false); return; }
      if (!res.ok) throw new Error(json.error || "Could not start payment");
      setPayment(json);
      setTimeout(() => formRef.current?.submit(), 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  const heading = !choice ? "" : choice.kind === "full" ? "Full fee" : `Term ${choice.no} of 3`;

  return (
    <>
      {/* options on the card */}
      {onlyTerm && terms ? (
        <button type="button" onClick={() => setChoice({ kind: "term", no: onlyTerm })} className={className || "btn-primary"}>
          <LockSvg /> Pay Term {onlyTerm} · {rupees(terms[onlyTerm - 1] ?? 0)}
        </button>
      ) : compact ? (
        <button type="button" onClick={() => setChoice({ kind: "full" })} className={className || "btn-primary w-full"}>
          <LockSvg /> Pay Now
        </button>
      ) : (
        <button type="button" onClick={() => setChoice({ kind: "full" })} className="btn-primary w-full">
          <LockSvg /> Pay full fee {rupees(fee)}
        </button>
      )}
      {!compact && !onlyTerm && terms && (
        <div className="mt-3">
          <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">or pay in 3 terms</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {terms.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setChoice({ kind: "term", no: i + 1 })}
                className={`rounded-xl border-2 px-1 py-2 text-center transition hover:border-brand-600 hover:bg-brand-50 ${i === 0 ? "border-brand-200 bg-white" : "border-slate-200 bg-white"}`}
              >
                <span className="block text-[11px] font-semibold text-slate-500">Term {i + 1}</span>
                <span className="block text-sm font-extrabold text-slate-900">{rupees(t)}</span>
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-center text-[11px] text-slate-400">Term 2 &amp; 3: for students already enrolled</p>
        </div>
      )}

      {/* pop-up – rendered into <body> so the card's hover/transform and overflow can't clip or move it */}
      {choice && createPortal(
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Pay ${heading} for ${title}`}
            className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white text-left shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 bg-gradient-to-br from-brand-900 to-brand-700 p-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">{heading}</p>
                <p className="mt-1 text-3xl font-extrabold">{rupees(amount)}</p>
                <p className="mt-1 text-sm text-brand-100">{title}</p>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="rounded-lg p-1.5 text-white/80 hover:bg-white/10">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>

            {me === undefined ? (
              <p className="p-8 text-center text-sm text-slate-500">Checking your account…</p>
            ) : me === null ? (
              <div className="space-y-3 p-5">
                <p className="text-base font-bold text-slate-900">Log in to pay</p>
                <p className="text-sm text-slate-600">Sign in or create a free account so your payments and receipts are saved to your account.</p>
                <a href={`/api/auth/google?next=${encodeURIComponent(here)}`} className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
                  Continue with Google
                </a>
                <div className="grid grid-cols-2 gap-2">
                  <a href={`/login?next=${encodeURIComponent(here)}`} className="btn-primary py-2.5 text-sm">Log in</a>
                  <a href={`/login?mode=signup&next=${encodeURIComponent(here)}`} className="btn-outline py-2.5 text-sm">Create account</a>
                </div>
              </div>
            ) : (
            <form onSubmit={onSubmit} className="space-y-4 p-5">
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Paying as <strong className="text-slate-900">{me.name}</strong> · {me.email}
              </p>
              {isNew ? (
                <>
                  {choice.kind === "term" && terms && (
                    <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                      You are choosing the 3-term option (total {rupees(fee)}). Then Term 2 {rupees(terms[1])} is due {due[1].toLowerCase()}, and
                      Term 3 {rupees(terms[2])} {due[2].toLowerCase()}. Pay them later from your account or the term buttons here.
                    </p>
                  )}
                  <div>
                    <label className="label" htmlFor={`${slug}-nm1`}>Your name *</label>
                    <input id={`${slug}-nm1`} name="name" required minLength={2} maxLength={100} className="input" autoComplete="name" placeholder="e.g. Ravi Kumar" defaultValue={me.name} />
                  </div>
                  <div>
                    <label className="label" htmlFor={`${slug}-ph`}>Mobile number *</label>
                    <input id={`${slug}-ph`} name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit Indian mobile number" className="input" autoComplete="tel-national" placeholder="10-digit mobile" defaultValue={me.phone} />
                  </div>
                  <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600">
                    <input type="checkbox" name="agree" value="1" defaultChecked className="mt-0.5 h-4 w-4" />
                    <span>
                      I agree to the <Link href="/terms-and-conditions" target="_blank" className="font-semibold text-brand-700 underline">Terms</Link>,{" "}
                      <Link href="/privacy-policy" target="_blank" className="font-semibold text-brand-700 underline">Privacy Policy</Link> and{" "}
                      <Link href="/refund-policy" target="_blank" className="font-semibold text-brand-700 underline">Refund Policy</Link>.
                    </span>
                  </label>
                </>
              ) : (
                <p className="text-sm text-slate-600">We&apos;ll find the Term 1 payment on your account for this course and take you to pay Term {choice.kind === "term" ? choice.no : ""}.</p>
              )}

              {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full text-base">
                <LockSvg /> {loading ? "Opening secure payment…" : `Pay ${rupees(amount)}`}
              </button>
              <p className="text-center text-[11px] text-slate-500">Secure payment by Airpay · UPI · Cards · Net Banking</p>
            </form>
            )}
          </div>
        </div>,
        document.body
      )}

      {payment && (
        <form ref={formRef} action={payment.action} method="POST" className="hidden">
          {Object.entries(payment.fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
      )}
    </>
  );
}
