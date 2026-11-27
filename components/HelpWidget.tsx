"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site, formatPhone, telLink, whatsappLink } from "@/lib/site";
import { CloseIcon, PhoneIcon, WhatsAppIcon } from "./Icons";

const KEY = "aarutrix-help-dismissed";

/**
 * Shown on every public page (bottom-right):
 *  - a WhatsApp chat button, always visible
 *  - a "Need help choosing a course?" card that appears after a few seconds, once per visit
 */
export default function HelpWidget() {
  const [card, setCard] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(KEY) === "1"; } catch {}
    if (dismissed) return;
    const t = setTimeout(() => setCard(true), 6000);
    return () => clearTimeout(t);
  }, []);

  function close() {
    setCard(false);
    try { sessionStorage.setItem(KEY, "1"); } catch {}
  }

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {card && (
        <div role="dialog" aria-label="Need help choosing a course?" className="pointer-events-auto w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold leading-snug text-slate-900">Need help choosing a course?</p>
            <button type="button" onClick={close} aria-label="Close" className="-mr-1 -mt-1 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-sm text-slate-600">Chat with our counsellor about courses, fees and batches.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" onClick={close} className="btn-primary px-4 py-2 text-sm">
              Talk to Us
            </a>
            <a href={telLink(site.phones[0])} className="btn-outline px-3 py-2 text-sm">
              <PhoneIcon className="h-4 w-4" /> Call
            </a>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
            <Link href="/courses" onClick={close} className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-brand-600 hover:text-brand-700">Find courses</Link>
            <Link href="/refund-policy" onClick={close} className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-brand-600 hover:text-brand-700">Refund policy</Link>
            <Link href="/pay-fees" onClick={close} className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-600 hover:border-brand-600 hover:text-brand-700">Student fees</Link>
          </div>
        </div>
      )}
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp ${formatPhone(site.phones[0])}`}
        className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#25D366] py-3 pl-3 pr-4 font-semibold text-white shadow-xl transition hover:scale-105"
      >
        <WhatsAppIcon className="h-6 w-6" />
        <span className="text-sm">WhatsApp</span>
      </a>
    </div>
  );
}
