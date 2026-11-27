"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site, formatPhone, telLink, whatsappLink } from "@/lib/site";
import { CloseIcon, PhoneIcon, WhatsAppIcon } from "./Icons";

const KEY = "aarutrix-help-dismissed";

/** Friendly assistant avatar (drawn, not a photo of a real person). */
function AgentAvatar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="agent-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b6ef6" />
          <stop offset="1" stopColor="#1e318a" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill="url(#agent-bg)" />
      {/* headset band */}
      <path d="M16 31a16 16 0 0 1 32 0" fill="none" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
      {/* face */}
      <rect x="18" y="22" width="28" height="22" rx="10" fill="#fff" />
      <circle cx="26.5" cy="32" r="2.6" fill="#1e318a" />
      <circle cx="37.5" cy="32" r="2.6" fill="#1e318a" />
      <path d="M27 38.5c2.8 2.2 7.2 2.2 10 0" fill="none" stroke="#1e318a" strokeWidth="2.2" strokeLinecap="round" />
      {/* ear cups + mic */}
      <rect x="12.5" y="28" width="6" height="11" rx="3" fill="#fbbf24" />
      <rect x="45.5" y="28" width="6" height="11" rx="3" fill="#fbbf24" />
      <path d="M48.5 39v3.5a4 4 0 0 1-4 4H38" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="37" cy="46.5" r="2" fill="#fbbf24" />
      {/* antenna */}
      <path d="M32 22v-5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="15" r="2.6" fill="#fbbf24" />
    </svg>
  );
}

/**
 * Shown on every public page (bottom-right):
 *  - an assistant avatar button; a "Need help?" bubble appears beside it after a few seconds (once per visit)
 *  - clicking opens a small chat panel: Make a Call / Chat with us on WhatsApp + quick links
 */
export default function HelpWidget() {
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(KEY) === "1"; } catch {}
    if (dismissed) return;
    const t = setTimeout(() => setBubble(true), 5000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function remember() {
    setBubble(false);
    try { sessionStorage.setItem(KEY, "1"); } catch {}
  }

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div role="dialog" aria-label="Aarutrix assistant" className="pointer-events-auto w-[19rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center gap-3 bg-gradient-to-r from-brand-700 to-brand-900 px-4 py-3 text-white">
            <AgentAvatar className="h-10 w-10 shrink-0 rounded-full ring-2 ring-white/40" />
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-tight">Aarutrix Assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-brand-100">
                <span className="h-2 w-2 rounded-full bg-green-400" /> {site.hours.split(",")[0]}
              </p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg p-1 text-white/80 hover:bg-white/10">
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 p-4">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-slate-100 px-3 py-2 text-sm text-slate-800">
              👋 Hi! Need help choosing a course, checking fees or paying? Talk to our counsellor.
            </div>
            <a href={telLink(site.phones[0])} className="btn-primary w-full py-2.5 text-sm">
              <PhoneIcon className="h-4 w-4" /> Make a Call · {formatPhone(site.phones[0])}
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn w-full bg-[#25D366] py-2.5 text-sm text-white hover:bg-[#1ebe5b]"
            >
              <WhatsAppIcon className="h-4 w-4" /> Chat with us on WhatsApp
            </a>
            <div className="flex flex-wrap gap-1.5 pt-1 text-xs">
              <Link href="/courses" onClick={() => setOpen(false)} className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-brand-600 hover:text-brand-700">Find courses</Link>
              <Link href="/pay-fees" onClick={() => setOpen(false)} className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-brand-600 hover:text-brand-700">Student fees</Link>
              <Link href="/refund-policy" onClick={() => setOpen(false)} className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-brand-600 hover:text-brand-700">Refund policy</Link>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        {bubble && !open && (
          <div className="pointer-events-auto relative rounded-2xl border border-slate-200 bg-white py-2 pl-3 pr-8 shadow-xl">
            <button type="button" onClick={() => { setOpen(true); remember(); }} className="text-left">
              <span className="block text-sm font-bold text-slate-900">Need help choosing a course?</span>
              <span className="block text-xs font-semibold text-brand-700">Talk to us →</span>
            </button>
            <button type="button" onClick={remember} aria-label="Dismiss" className="absolute right-1.5 top-1.5 rounded p-1 text-slate-400 hover:text-slate-700">
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => { setOpen((o) => !o); remember(); }}
          aria-label={open ? "Close assistant" : "Open assistant: call or WhatsApp"}
          aria-expanded={open}
          className={`pointer-events-auto relative grid h-12 w-12 place-items-center rounded-full shadow-xl ring-[3px] ring-white transition hover:scale-110 sm:h-[52px] sm:w-[52px] ${open ? "" : "agent-bob"}`}
        >
          {open ? (
            <span className="grid h-full w-full place-items-center rounded-full bg-brand-800 text-white"><CloseIcon className="h-5 w-5" /></span>
          ) : (
            <>
              {/* expanding "online" ring behind the avatar */}
              <span aria-hidden className="agent-ring absolute inset-0 rounded-full bg-brand-500" />
              <AgentAvatar className="relative h-full w-full" />
              <span aria-hidden className="agent-dot absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
