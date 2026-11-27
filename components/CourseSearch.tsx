"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { MenuCourse } from "@/lib/site";

/** Header search: suggests matching courses while typing; Enter shows all results on the Courses page. */
export default function CourseSearch({ courses, className = "", onDone }: { courses: MenuCourse[]; className?: string; onDone?: () => void }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const term = q.trim().toLowerCase();
  const matches = term
    ? courses.filter((c) => c.title.toLowerCase().includes(term) || c.category.toLowerCase().includes(term)).slice(0, 6)
    : [];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!term) return;
    setOpen(false);
    onDone?.();
    router.push(`/courses?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">Search courses</label>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden>
        <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
      </svg>
      <input
        id={id}
        type="search"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search courses"
        autoComplete="off"
        className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
      {open && term && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {matches.length ? (
            <ul>
              {matches.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/courses/${c.slug}`}
                    onClick={() => { setOpen(false); setQ(""); onDone?.(); }}
                    className="block px-4 py-2.5 hover:bg-brand-50"
                  >
                    <span className="block text-sm font-semibold text-slate-900">{c.title}</span>
                    <span className="block text-xs text-slate-500">{c.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-slate-500">No course matches “{q.trim()}”.</p>
          )}
          <button type="submit" className="block w-full border-t border-slate-100 px-4 py-2.5 text-left text-xs font-semibold text-brand-700 hover:bg-brand-50">
            See all results for “{q.trim()}” →
          </button>
        </div>
      )}
    </form>
  );
}
