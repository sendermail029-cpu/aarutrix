import Link from "next/link";
import type { Course } from "@/lib/courses";
import { categoryTheme, courseVisual, toolLogo } from "./CourseCard";
import { BriefcaseIcon, ClockIcon, LaptopIcon } from "./Icons";

// Positions for up to 5 floating tool tiles on the right side (desktop). Fixed, so server and client match.
const SPOTS = [
  { cls: "right-[8%] top-[14%]", size: "h-24 w-24", img: "h-14 w-14", rot: "rotate-[-6deg]", delay: "0s" },
  { cls: "right-[27%] top-[42%]", size: "h-20 w-20", img: "h-11 w-11", rot: "rotate-[5deg]", delay: "1.2s" },
  { cls: "right-[6%] bottom-[10%]", size: "h-16 w-16", img: "h-9 w-9", rot: "rotate-[8deg]", delay: "2.1s" },
  { cls: "right-[36%] top-[8%]", size: "h-14 w-14", img: "h-8 w-8", rot: "rotate-[-10deg]", delay: "0.6s" },
  { cls: "right-[44%] bottom-[12%]", size: "h-14 w-14", img: "h-8 w-8", rot: "rotate-[4deg]", delay: "1.7s" },
];

/** Compact hero for a course page: category colour, the course's tool logos floating on the right. */
export default function CourseHero({ course }: { course: Course }) {
  const theme = categoryTheme(course.category);
  const { tools } = courseVisual(course);
  const withLogo = tools.filter((t) => toolLogo(t));

  return (
    <section className={`relative overflow-hidden bg-gradient-to-br ${theme.bg} text-white`}>
      <div className="absolute inset-0 bg-slate-950/55" />
      <div aria-hidden className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgb(255_255_255/0.5)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div aria-hidden className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

      {/* floating tool logos (desktop) */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 lg:block">
        {withLogo.length > 0
          ? withLogo.slice(0, SPOTS.length).map((t, i) => {
              const s = SPOTS.at(i)!;
              return (
                <span key={t} className={`absolute ${s.cls}`}>
                  <span className={`tool-float grid ${s.size} ${s.rot} place-items-center rounded-2xl bg-white shadow-2xl ring-4 ring-white/15`} style={{ animationDelay: s.delay }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={toolLogo(t)!} alt="" className={`${s.img} object-contain`} />
                  </span>
                </span>
              );
            })
          : (
            <span className="absolute right-[10%] top-1/2 -translate-y-1/2">
              <span className="tool-float grid h-28 w-28 place-items-center rounded-3xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
                <theme.Icon className="h-14 w-14 text-white" />
              </span>
            </span>
          )}
      </div>

      <div className="container-x relative py-10 md:py-12">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-white/75" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link href="/courses" className="hover:text-white">Course Details</Link>
          <span>/</span>
          <Link href={`/courses?category=${encodeURIComponent(course.category)}`} className="text-white hover:underline">{course.category}</Link>
        </nav>
        <h1 className="mt-3 max-w-2xl text-3xl text-white md:text-4xl lg:text-[2.6rem] lg:leading-tight">{course.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 md:text-base md:leading-7">{course.short_description}</p>

        <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold sm:text-sm">
          {course.duration && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20 backdrop-blur"><ClockIcon className="h-4 w-4" /> {course.duration}</span>
          )}
          {Boolean(course.includes_internship) && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3 py-1.5"><BriefcaseIcon className="h-4 w-4" /> {course.internship_duration ? `${course.internship_duration} internship` : "Internship included"}</span>
          )}
          {course.mode && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20 backdrop-blur"><LaptopIcon className="h-4 w-4" /> {course.mode}</span>
          )}
        </div>

        {tools.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tools.map((t) => {
              const logo = toolLogo(t);
              return (
                <span key={t} className="inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {logo && <img src={logo} alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain" />}
                  {t}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
