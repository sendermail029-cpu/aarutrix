"use client";

import { useState } from "react";

export default function ContactForm({ branches }: { branches: string[] }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not send message");
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-2xl bg-green-50 p-6 text-green-800">
        <p className="text-lg font-bold">Thank you! Your message has been received.</p>
        <p className="mt-1 text-sm">Our team will contact you shortly.</p>
        <button onClick={() => setState("idle")} className="mt-4 text-sm font-semibold underline">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div>
        <label className="label" htmlFor="c-name">Full name *</label>
        <input id="c-name" name="name" required maxLength={120} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="c-phone">Mobile number *</label>
        <input id="c-phone" name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit mobile number" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="c-email">Email</label>
        <input id="c-email" name="email" type="email" maxLength={120} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="c-branch">Branch</label>
        <select id="c-branch" name="branch" className="input">
          {branches.map((b) => <option key={b}>{b}</option>)}
          <option>Online</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-subject">Subject</label>
        <input id="c-subject" name="subject" maxLength={200} className="input" placeholder="e.g. Fee details for Digital Marketing" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-message">Message *</label>
        <textarea id="c-message" name="message" required rows={5} maxLength={3000} className="input" />
      </div>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="btn-primary sm:col-span-2">
        {state === "sending" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
