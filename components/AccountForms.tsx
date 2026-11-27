"use client";

import { useState } from "react";

async function post(body: object) {
  const res = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Could not save");
  return json.message as string;
}

/** Edit profile (name, mobile) + change / set password. */
export default function AccountForms({ name, email, phone, hasPassword }: { name: string; email: string; phone: string; hasPassword: boolean }) {
  const [pMsg, setPMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [wMsg, setWMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState("");

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy("p"); setPMsg(null);
    const d = Object.fromEntries(new FormData(e.currentTarget).entries());
    try { setPMsg({ ok: true, text: await post({ action: "profile", ...d }) }); setTimeout(() => window.location.reload(), 700); }
    catch (err) { setPMsg({ ok: false, text: err instanceof Error ? err.message : "Error" }); }
    setBusy("");
  }

  async function savePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy("w"); setWMsg(null);
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries());
    if (d.next !== d.confirm) { setWMsg({ ok: false, text: "New passwords do not match." }); setBusy(""); return; }
    try { setWMsg({ ok: true, text: await post({ action: "password", current: d.current, next: d.next }) }); form.reset(); }
    catch (err) { setWMsg({ ok: false, text: err instanceof Error ? err.message : "Error" }); }
    setBusy("");
  }

  const note = (m: { ok: boolean; text: string } | null) =>
    m && <p className={`rounded-xl p-3 text-sm ${m.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{m.text}</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="card space-y-4 p-6">
        <h3 className="text-base">Profile</h3>
        <div>
          <label className="label" htmlFor="ac-name">Full name</label>
          <input id="ac-name" name="name" required minLength={2} maxLength={100} defaultValue={name} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="ac-email">Email</label>
          <input id="ac-email" value={email} disabled className="input bg-slate-50 text-slate-500" />
        </div>
        <div>
          <label className="label" htmlFor="ac-phone">Mobile number</label>
          <input id="ac-phone" name="phone" type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} defaultValue={phone} className="input" placeholder="10-digit mobile" />
        </div>
        {note(pMsg)}
        <button disabled={busy === "p"} className="btn-primary">{busy === "p" ? "Saving…" : "Save profile"}</button>
      </form>

      <form onSubmit={savePassword} className="card space-y-4 p-6">
        <h3 className="text-base">{hasPassword ? "Change password" : "Set a password"}</h3>
        {!hasPassword && <p className="text-xs text-slate-500">You signed in with Google. Set a password if you also want to log in with your email.</p>}
        {hasPassword && (
          <div>
            <label className="label" htmlFor="ac-cur">Current password</label>
            <input id="ac-cur" name="current" type="password" required className="input" autoComplete="current-password" />
          </div>
        )}
        <div>
          <label className="label" htmlFor="ac-new">New password</label>
          <input id="ac-new" name="next" type="password" required minLength={8} className="input" autoComplete="new-password" placeholder="At least 8 characters" />
        </div>
        <div>
          <label className="label" htmlFor="ac-conf">Confirm new password</label>
          <input id="ac-conf" name="confirm" type="password" required minLength={8} className="input" autoComplete="new-password" />
        </div>
        {note(wMsg)}
        <button disabled={busy === "w"} className="btn-primary">{busy === "w" ? "Saving…" : hasPassword ? "Change password" : "Set password"}</button>
      </form>
    </div>
  );
}

export function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }}
      className={className || "btn-outline"}
    >
      Log out
    </button>
  );
}
