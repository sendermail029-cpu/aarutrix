"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type HeaderUser = { name: string; email: string; avatar: string | null } | null;

const initialsOf = (name: string) => name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

function Avatar({ user, size = "h-9 w-9" }: { user: NonNullable<HeaderUser>; size?: string }) {
  return user.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatar} alt="" className={`${size} rounded-full object-cover`} referrerPolicy="no-referrer" />
  ) : (
    <span className={`${size} grid place-items-center rounded-full bg-brand-700 text-sm font-bold text-white`}>{initialsOf(user.name)}</span>
  );
}

const items = [
  { href: "/account#courses", label: "My courses" },
  { href: "/account#payments", label: "My payments" },
  { href: "/pay-fees", label: "Pay fees" },
  { href: "/account#settings", label: "Account settings" },
];

/** Header: "Login / Sign up" button, or the student's avatar with an account dropdown. */
export default function UserMenu({ user, mobile = false }: { user: HeaderUser; mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  if (!user) {
    return mobile ? (
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Link href="/login" className="btn-outline py-2.5 text-sm">Log in</Link>
        <Link href="/login?mode=signup" className="btn-primary py-2.5 text-sm">Sign up</Link>
      </div>
    ) : (
      <Link href="/login" className="btn-primary shrink-0 px-4 py-2 text-sm">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
        Login / Sign up
      </Link>
    );
  }

  if (mobile) {
    return (
      <div className="mt-2 rounded-2xl border border-slate-200 p-3">
        <div className="flex items-center gap-3">
          <Avatar user={user} />
          <div className="min-w-0"><p className="truncate font-semibold text-slate-900">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1 text-sm">
          {items.map((i) => <Link key={i.href} href={i.href} className="rounded-lg px-2 py-2 text-slate-700 hover:bg-slate-50">{i.label}</Link>)}
        </div>
        <button type="button" onClick={logout} className="mt-1 w-full rounded-lg px-2 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Log out</button>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1.5 rounded-full p-0.5 ring-2 ring-transparent transition hover:ring-brand-200"
      >
        <Avatar user={user} />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`h-4 w-4 text-slate-500 transition ${open ? "rotate-180" : ""}`} aria-hidden><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center gap-3 border-b border-slate-100 p-4">
            <Avatar user={user} size="h-11 w-11" />
            <div className="min-w-0"><p className="truncate font-bold text-slate-900">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
          </div>
          <div className="py-1.5">
            {items.map((i) => (
              <Link key={i.href} href={i.href} role="menuitem" onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">{i.label}</Link>
            ))}
            <Link href="/contact" role="menuitem" onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">Help and support</Link>
          </div>
          <button type="button" role="menuitem" onClick={logout} className="block w-full border-t border-slate-100 px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Log out</button>
        </div>
      )}
    </div>
  );
}
