import Link from "next/link";
import { type Course, finalPrice, inr, termPlan } from "@/lib/courses";
import { site } from "@/lib/site";
import { CourseImage, categoryTheme, courseVisual, toolLogo } from "./CourseCard";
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
  const visual = courseVisual(course);
  const theme = categoryTheme(course.category);
  const mainLogo = visual.tools.map(toolLogo).find(Boolean) ?? null;
  const badge = isNew
    ? { text: "New", cls: "bg-violet-600 text-white" }
    : course.includes_internship
    ? { text: "Internship", cls: "bg-emerald-500 text-white" }
    : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/10] overflow-hidden" aria-label={course.title}>
        {course.image_url ? (
          <CourseImage course={course} className="transition duration-500 group-hover:scale-105" />
        ) : (
          <>
            {/* dark category-coloured background with a soft pattern */}
            <span className={`absolute inset-0 bg-gradient-to-br ${theme.bg}`} />
            <span className="absolute inset-0 bg-slate-950/45" />
            <span aria-hidden className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgb(255_255_255/0.4)_1px,transparent_1px)] [background-size:16px_16px]" />
            <span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            {/* main tool logo, large, in the centre */}
            <span className="absolute inset-x-0 top-[16%] flex justify-center">
              <span className="grid h-[72px] w-[72px] place-items-center rounded-2xl bg-white shadow-2xl ring-4 ring-white/20 transition duration-500 group-hover:scale-110">
                {mainLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mainLogo} alt="" width={44} height={44} className="h-11 w-11 object-contain" />
                ) : (
                  <theme.Icon className="h-9 w-9 text-brand-700" />
                )}
              </span>
            </span>
            {visual.tools.length > 0 && (
              <span className="absolute inset-x-3 bottom-3 flex flex-nowrap justify-center gap-1.5 overflow-hidden">
                {visual.tools.slice(0, 3).map((t) => {
                  const logo = toolLogo(t);
                  return (
                    <span key={t} className="inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-1 text-[10.5px] font-semibold leading-none text-slate-800 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {logo && <img src={logo} alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain" loading="lazy" />}
                      {t}
                    </span>
                  );
                })}
              </span>
            )}
          </>
        )}
        {badge && <span className={`absolute left-3 top-3 rounded-md px-2 py-0.5 text-[11px] font-bold shadow ${badge.cls}`}>{badge.text}</span>}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-[15px] leading-snug">
          <Link href={`/courses/${course.slug}`} className="hover:text-brand-700">{course.title}</Link>
        </h3>
        <p className="mt-1.5 text-xs text-slate-500">
          <span className="font-semibold text-brand-700">{course.category}</span>
          {course.level ? ` · ${course.level}` : ""}
        </p>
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
