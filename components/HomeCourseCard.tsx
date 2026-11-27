import Link from "next/link";
import { type Course, finalPrice, inr, termPlan } from "@/lib/courses";
import { site } from "@/lib/site";
import { CourseImage } from "./CourseCard";
import PayNowButton from "./PayNowButton";
import { ClockIcon, LaptopIcon } from "./Icons";

/**
 * Compact course card for the home page (client's "Popular Courses" layout):
 * picture + badge, title, level, duration/mode, price with offer, View Details + Pay Now.
 * Badges show only real facts (New / Internship) — no invented ratings or "bestseller" claims.
 */
export default function HomeCourseCard({ course, isNew = false }: { course: Course; isNew?: boolean }) {
  const price = finalPrice(course);
  const regular = Number(course.price);
  const discounted = price < regular;
  const terms = termPlan(course);
  const badge = isNew
    ? { text: "New", cls: "bg-violet-600 text-white" }
    : course.includes_internship
    ? { text: "Internship", cls: "bg-emerald-500 text-white" }
    : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/10] overflow-hidden" aria-label={course.title}>
        <CourseImage course={course} className="transition duration-500 group-hover:scale-105" />
        {badge && <span className={`absolute left-3 top-3 rounded-md px-2 py-0.5 text-[11px] font-bold shadow ${badge.cls}`}>{badge.text}</span>}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-[15px] leading-snug">
          <Link href={`/courses/${course.slug}`} className="hover:text-brand-700">{course.title}</Link>
        </h3>
        <p className="mt-1.5 text-xs text-slate-500">{course.level || course.category}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
          {course.duration && <span className="flex items-center gap-1"><ClockIcon className="h-3.5 w-3.5" /> {course.duration}{course.internship_duration ? ` + ${course.internship_duration} internship` : ""}</span>}
          {course.mode && <span className="flex items-center gap-1"><LaptopIcon className="h-3.5 w-3.5" /> {course.mode}</span>}
        </p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
          <span className="text-xl font-extrabold text-slate-900">{inr(price)}</span>
          {discounted && (
            <>
              <span className="text-sm text-slate-400 line-through">{inr(regular)}</span>
              <span className="text-xs font-bold text-green-600">{Math.round((1 - price / regular) * 100)}% OFF</span>
            </>
          )}
        </div>
        {terms && <p className="text-[11px] text-slate-500">or 3 terms from {inr(Math.min(...terms))}</p>}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Link href={`/courses/${course.slug}`} className="btn-primary px-2 py-2.5 text-sm">View Details</Link>
          <PayNowButton
            compact
            className="btn-outline px-2 py-2.5 text-sm"
            slug={course.slug}
            title={course.title}
            fee={price}
            terms={terms}
            due={site.termDue}
            branches={site.offices.map((o) => o.city)}
          />
        </div>
      </div>
    </article>
  );
}
