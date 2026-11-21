"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { MailIcon, MenuIcon, CloseIcon, PhoneIcon } from "./Icons";
import { navLinks, site, formatPhone, telLink } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-brand-950 text-xs text-brand-100 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <p>Head Office: Lalapet, Guntur &nbsp;•&nbsp; Branch: Markapur</p>
          <div className="flex items-center gap-5">
            <a href={telLink(site.phones[0])} className="flex items-center gap-1.5 hover:text-white">
              <PhoneIcon className="h-3.5 w-3.5" /> {formatPhone(site.phones[0])}
            </a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 hover:text-white">
              <MailIcon className="h-3.5 w-3.5" /> {site.email}
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between md:h-20">
          <Logo className="h-11 md:h-14" />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  isActive(l.href) ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:text-brand-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link href="/courses" className="btn-primary ml-3">
              Enroll Now
            </Link>
          </nav>
          <button
            className="rounded-lg p-2 text-slate-800 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav className="border-t border-slate-100 bg-white md:hidden" aria-label="Mobile">
            <div className="container-x flex flex-col py-3">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-lg px-3 py-3 font-semibold ${isActive(l.href) ? "text-brand-700" : "text-slate-800"}`}
                >
                  {l.label}
                </Link>
              ))}
              <a href={telLink(site.phones[0])} className="btn-primary mt-2">
                <PhoneIcon className="h-4 w-4" /> Call {formatPhone(site.phones[0])}
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
