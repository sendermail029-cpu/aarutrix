"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import CourseSearch from "./CourseSearch";
import UserMenu, { type HeaderUser } from "./UserMenu";
import { MailIcon, MenuIcon, CloseIcon, PhoneIcon } from "./Icons";
import { navLinks, site, formatPhone, telLink, type MenuCourse } from "@/lib/site";

const Chevron = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** Courses grouped by category, in category order. */
function groupByCategory(courses: MenuCourse[]) {
  const map = new Map<string, MenuCourse[]>();
  for (const c of courses) map.set(c.category, [...(map.get(c.category) ?? []), c]);
  return [...map.entries()];
}

export default function Header({ courses = [], user = null }: { courses?: MenuCourse[]; user?: HeaderUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobileCourses, setMobileCourses] = useState(false);
  useEffect(() => { setOpen(false); setMega(false); }, [pathname]);
  // Close the course menu after a short delay, so moving the mouse down into it does not close it.
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openMega = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setMega(true); };
  const closeMegaSoon = () => { if (closeTimer.current) clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setMega(false), 180); };

  const groups = groupByCategory(courses);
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

      <div className="relative border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4 md:h-20">
          <Logo className="h-11 md:h-14" />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {navLinks.map((l) =>
              l.href === "/courses" ? (
                <div key={l.href} onMouseEnter={openMega} onMouseLeave={closeMegaSoon}>
                  <Link
                    href={l.href}
                    aria-haspopup="true"
                    aria-expanded={mega}
                    onFocus={openMega}
                    className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition xl:px-4 ${
                      isActive(l.href) || mega ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:text-brand-700"
                    }`}
                  >
                    {l.label} <Chevron className={`h-4 w-4 transition ${mega ? "rotate-180" : ""}`} />
                  </Link>
                  {mega && groups.length > 0 && (
                    <div className="absolute inset-x-0 top-full z-50" onMouseEnter={openMega} onMouseLeave={closeMegaSoon} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMega(false); }}>
                      <div className="container-x">
                      <div className="mx-auto mt-2 grid max-w-5xl gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl md:grid-cols-[1fr_220px]">
                        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                          {groups.map(([cat, list]) => (
                            <div key={cat}>
                              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">{cat}</p>
                              <ul className="mt-2 space-y-1.5">
                                {list.slice(0, 6).map((c) => (
                                  <li key={c.slug}>
                                    <Link href={`/courses/${c.slug}`} className="block text-sm text-slate-700 hover:text-brand-700">{c.title}</Link>
                                  </li>
                                ))}
                                {list.length > 6 && (
                                  <li><Link href={`/courses?category=${encodeURIComponent(cat)}`} className="text-xs font-semibold text-brand-700">+{list.length - 6} more →</Link></li>
                                )}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-col justify-between rounded-xl bg-gradient-to-br from-brand-50 to-white p-5">
                          <div>
                            <p className="font-bold text-slate-900">Find the right course for you</p>
                            <p className="mt-1 text-sm text-slate-600">Training + internship programmes in Guntur, Markapur and online.</p>
                          </div>
                          <Link href="/courses" className="btn-primary mt-4 w-full py-2.5 text-sm">Browse all courses</Link>
                        </div>
                      </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition xl:px-4 ${
                    isActive(l.href) ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:text-brand-700"
                  }`}
                >
                  {l.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <CourseSearch courses={courses} className="w-44 xl:w-56" />
            <UserMenu user={user} />
          </div>

          <button
            className="rounded-lg p-2 text-slate-800 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav className="max-h-[80vh] overflow-y-auto border-t border-slate-100 bg-white lg:hidden" aria-label="Mobile">
            <div className="container-x flex flex-col py-3">
              <CourseSearch courses={courses} className="mb-2" onDone={() => setOpen(false)} />
              {navLinks.map((l) =>
                l.href === "/courses" ? (
                  <div key={l.href}>
                    <button
                      type="button"
                      onClick={() => setMobileCourses((v) => !v)}
                      aria-expanded={mobileCourses}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-3 font-semibold ${isActive(l.href) ? "text-brand-700" : "text-slate-800"}`}
                    >
                      {l.label} <Chevron className={`h-5 w-5 transition ${mobileCourses ? "rotate-180" : ""}`} />
                    </button>
                    {mobileCourses && (
                      <div className="mb-2 ml-3 border-l-2 border-brand-100 pl-3">
                        <Link href="/courses" className="block py-2 text-sm font-semibold text-brand-700">All courses</Link>
                        {groups.map(([cat, list]) => (
                          <div key={cat} className="py-1.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">{cat}</p>
                            {list.map((c) => (
                              <Link key={c.slug} href={`/courses/${c.slug}`} className="block py-1.5 text-sm text-slate-700 hover:text-brand-700">
                                {c.title}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`rounded-lg px-3 py-3 font-semibold ${isActive(l.href) ? "text-brand-700" : "text-slate-800"}`}
                  >
                    {l.label}
                  </Link>
                )
              )}
              <UserMenu user={user} mobile />
              <a href={telLink(site.phones[0])} className="btn-outline mt-2">
                <PhoneIcon className="h-4 w-4" /> Call {formatPhone(site.phones[0])}
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
