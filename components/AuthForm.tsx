"use client";

import Link from "next/link";
import { useState } from "react";

const ERRORS: Record<string, string> = {
  google_off: "Google sign-in is not set up yet. Please create an account with your email for now.",
  google_failed: "Google sign-in did not complete. Please try again.",
  account_disabled: "This account has been disabled. Please contact us.",
};

const GoogleG = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

export default function AuthForm({ initialMode, next, error }: { initialMode: "login" | "signup"; next: string; error?: string }) {
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(error ? ERRORS[error] ?? "Something went wrong. Please try again." : "");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, next }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      window.location.href = json.next || "/account";
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setMsg(""); }}
            className={`rounded-lg py-2 transition ${mode === m ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-800"}`}
          >
            {m === "login" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>

      <a
        href={`/api/auth/google?next=${encodeURIComponent(next)}`}
        className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
      >
        <GoogleG /> Continue with Google
      </a>

      <div className="my-5 flex items-center gap-3 text-xs font-semibold text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> OR <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label className="label" htmlFor="au-name">Full name</label>
            <input id="au-name" name="name" required minLength={2} maxLength={100} className="input" autoComplete="name" placeholder="e.g. Ravi Kumar" />
          </div>
        )}
        <div>
          <label className="label" htmlFor="au-email">Email address</label>
          <input id="au-email" name="email" type="email" required maxLength={120} className="input" autoComplete="email" placeholder="you@example.com" />
        </div>
        {mode === "signup" && (
          <div>
            <label className="label" htmlFor="au-phone">Mobile number</label>
            <div className="flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
              <span className="pl-4 text-sm font-semibold text-slate-500">+91</span>
              <input id="au-phone" name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit Indian mobile number" className="w-full rounded-xl border-0 bg-transparent px-3 py-2.5 text-sm text-slate-900 focus:outline-none" autoComplete="tel-national" placeholder="10-digit mobile" />
            </div>
          </div>
        )}
        <div>
          <label className="label" htmlFor="au-pass">Password</label>
          <input id="au-pass" name="password" type="password" required minLength={mode === "signup" ? 8 : 1} maxLength={100} className="input" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "signup" ? "At least 8 characters" : ""} />
        </div>

        {msg && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
          {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-slate-500">
        By continuing, you confirm you are 18 or older (or a parent/guardian) and agree to our{" "}
        <Link href="/terms-and-conditions" className="underline">Terms</Link> and <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}
