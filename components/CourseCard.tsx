import Link from "next/link";
import { type Course, finalPrice, inr, termPlan } from "@/lib/courses";
import { site } from "@/lib/site";
import PayNowButton from "./PayNowButton";
import {
  BookIcon, BriefcaseIcon, BugIcon, CalculatorIcon, ChartIcon, ClockIcon, CloudIcon, CodeIcon, LaptopIcon, MegaphoneIcon,
  MonitorIcon, PaletteIcon, ShieldIcon,
} from "./Icons";

/**
 * Photo + main tools for a category, shown on the home page course cards.
 * Tools are taken from the programmes' syllabi; update them here if courses change.
 */
export function categoryVisual(category: string) {
  const c = category.toLowerCase();
  if (/cyber|security|hacking/.test(c)) return { photo: "/skills-cyber.jpg", tools: ["Kali Linux", "Nmap", "Burp Suite", "Wireshark"] };
  if (/cloud|devops|aws/.test(c)) return { photo: "/skills-cloud.jpg", tools: ["AWS", "Docker", "Kubernetes", "Jenkins"] };
  if (/test|qa|selenium/.test(c)) return { photo: "/skills-testing.jpg", tools: ["Selenium", "Postman", "JMeter", "Cypress"] };
  if (/data|analytic|machine|\bai\b/.test(c)) return { photo: "/skills-data.jpg", tools: ["Python", "SQL", "Power BI", "Machine Learning"] };
  if (/market|seo|social|ads/.test(c)) return { photo: "/skills-marketing.jpg", tools: ["SEO", "Google Ads", "Meta Ads", "GA4"] };
  if (/design|graphic|ui|video/.test(c)) return { photo: "/skills-design.jpg", tools: ["Photoshop", "Illustrator", "Figma"] };
  if (/program|develop|code|web|python|java|software/.test(c)) return { photo: "/skills-programming.jpg", tools: ["React", "Next.js", "Node.js", "MySQL", "Gen AI"] };
  return { photo: "/hero-students.jpg", tools: [] as string[] };
}

/** Tool name → logo file in /public/tools (Devicon, MIT / Simple Icons, CC0). Tools not listed show as text only. */
const TOOL_LOGOS: Record<string, string> = {
  Java: "java", "Spring Boot": "spring", React: "react", MySQL: "mysql", Python: "python", NumPy: "numpy", Pandas: "pandas",
  "Next.js": "nextjs", "Node.js": "nodejs", AWS: "aws", Docker: "docker", Kubernetes: "kubernetes", Jenkins: "jenkins",
  Selenium: "selenium", Postman: "postman", Cypress: "cypress", JMeter: "jmeter", Photoshop: "photoshop",
  Illustrator: "illustrator", Figma: "figma", Wireshark: "wireshark", "Kali Linux": "kalilinux", "Burp Suite": "burpsuite",
  "Google Ads": "googleads", GA4: "googleanalytics", "Meta Ads": "meta",
};
export const toolLogo = (tool: string) => (TOOL_LOGOS[tool] ? `/tools/${TOOL_LOGOS[tool]}.svg` : null);

/** Category photo + the tools of THIS course (matched on its title, falling back to the category's tools). */
export function courseVisual(course: Pick<Course, "title" | "category">) {
  const v = categoryVisual(course.category);
  const t = course.title.toLowerCase();
  const tools =
    /java/.test(t) ? ["Java", "Spring Boot", "React", "MySQL"]
    : /power bi/.test(t) ? ["Power BI", "Excel", "SQL", "DAX"]
    : /python/.test(t) && /programming/.test(t) ? ["Python", "NumPy", "Pandas", "Gen AI"]
    : /full stack/.test(t) ? ["React", "Next.js", "Node.js", "MySQL", "Gen AI"]
    : v.tools;
  return { photo: v.photo, tools };
}

/** Picks an icon + colour theme from the course category (falls back to a book). */
export function categoryTheme(category: string) {
  const c = category.toLowerCase();
  if (/cyber|security|hacking/.test(c)) return { Icon: ShieldIcon, Sub: LaptopIcon, bg: "from-rose-500 via-red-600 to-slate-900" };
  if (/cloud|devops|aws/.test(c)) return { Icon: CloudIcon, Sub: CodeIcon, bg: "from-sky-500 via-blue-600 to-indigo-800" };
  if (/test|qa|selenium/.test(c)) return { Icon: BugIcon, Sub: CodeIcon, bg: "from-teal-500 via-emerald-600 to-slate-900" };
  if (/market|seo|social|ads/.test(c)) return { Icon: MegaphoneIcon, Sub: ChartIcon, bg: "from-orange-500 via-amber-500 to-yellow-400" };
  if (/data|analytic|machine|\bai\b/.test(c)) return { Icon: ChartIcon, Sub: CodeIcon, bg: "from-indigo-500 via-blue-700 to-slate-900" };
  if (/program|develop|code|web|python|java|software/.test(c)) return { Icon: CodeIcon, Sub: LaptopIcon, bg: "from-brand-600 via-brand-700 to-brand-900" };
  if (/account|tally|gst|finance/.test(c)) return { Icon: CalculatorIcon, Sub: ChartIcon, bg: "from-emerald-500 via-emerald-600 to-teal-700" };
  if (/design|graphic|photoshop|ui|video/.test(c)) return { Icon: PaletteIcon, Sub: MonitorIcon, bg: "from-fuchsia-500 via-purple-600 to-indigo-700" };
  if (/computer|basic|office|typing/.test(c)) return { Icon: MonitorIcon, Sub: LaptopIcon, bg: "from-sky-500 via-cyan-600 to-blue-700" };
  return { Icon: BookIcon, Sub: LaptopIcon, bg: "from-slate-600 via-slate-700 to-slate-900" };
}

export function CourseImage({ course, className = "" }: { course: Pick<Course, "image_url" | "title" | "category">; className?: string }) {
  if (course.image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={course.image_url} alt={course.title} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  }
  const { Icon, Sub, bg } = categoryTheme(course.category);
  return (
    <div className={`relative grid h-full w-full place-items-center overflow-hidden bg-gradient-to-br ${bg} ${className}`}>
      {/* soft pattern */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgb(255_255_255/0.35)_1px,transparent_1px)] [background-size:16px_16px]"
      />
      <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15" />
      <div aria-hidden className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-black/10" />
      <Sub className="absolute bottom-5 right-6 h-10 w-10 text-white/25" />
      <span className="relative grid h-20 w-20 place-items-center rounded-2xl bg-white/15 text-white shadow-lg ring-1 ring-white/30 backdrop-blur-sm">
        <Icon className="h-10 w-10" />
      </span>
      <span className="sr-only">{course.title}</span>
    </div>
  );
}

/** "NEW" badge only if the course was added in the last 30 days. */
export const isRecent = (c: Pick<Course, "created_at">) => Date.now() - new Date(c.created_at).getTime() < 30 * 864e5;

export default function CourseCard({ course, isNew = false }: { course: Course; isNew?: boolean }) {
  const price = finalPrice(course);
  const discounted = price < Number(course.price);
  const terms = termPlan(course);

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/9] overflow-hidden">
        <CourseImage course={course} className="transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-2">
          {isNew && <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-brand-700 shadow">NEW</span>}
          {discounted && (
            <span className="rounded-full bg-accent-500 px-2.5 py-1 text-xs font-bold text-slate-900 shadow">
              {Math.round((1 - price / Number(course.price)) * 100)}% OFF
            </span>
          )}
        </div>
        {course.level && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {course.level}
          </span>
        )}
        {Boolean(course.includes_internship) && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
            <BriefcaseIcon className="h-3.5 w-3.5" /> Training + Internship
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">{course.category}</span>
        <h3 className="mt-1.5 text-lg leading-snug">
          <Link href={`/courses/${course.slug}`} className="hover:text-brand-700">{course.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{course.short_description}</p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
          {course.duration && (
            <span className="flex items-center gap-1.5"><ClockIcon className="h-4 w-4" /> {course.duration}</span>
          )}
          {course.mode && (
            <span className="flex items-center gap-1.5"><LaptopIcon className="h-4 w-4" /> {course.mode}</span>
          )}
          {Boolean(course.includes_internship) && (
            <span className="flex items-center gap-1.5 text-emerald-700">
              <BriefcaseIcon className="h-4 w-4" /> Internship{course.internship_duration ? `: ${course.internship_duration}` : " included"}
            </span>
          )}
        </div>

        {/* price + payment */}
        <div className="mt-auto pt-5">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="mb-3">
              {Boolean(course.includes_internship) && (
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Training + internship fee</span>
              )}
              <span className="text-2xl font-extrabold text-slate-900">{inr(price)}</span>
              {discounted && <span className="ml-2 text-sm text-slate-400 line-through">{inr(Number(course.price))}</span>}
            </div>
            <PayNowButton
              slug={course.slug}
              title={course.title}
              fee={price}
              terms={terms}
              due={site.termDue}
              branches={site.offices.map((o) => o.city)}
            />
            <p className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
              {["UPI", "Cards", "Net Banking"].map((m) => (
                <span key={m} className="rounded border border-slate-200 bg-white px-1.5 py-0.5">{m}</span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
