import { AwardIcon, BriefcaseIcon, ClockIcon, ShieldIcon } from "./Icons";

const items = [
  { icon: ShieldIcon, title: "Industry Relevant", text: "Courses designed with working industry trainers." },
  { icon: ClockIcon, title: "Flexible Learning", text: "Classroom or live online, weekday and weekend batches." },
  { icon: AwardIcon, title: "Certificates", text: "Course and internship certificates on completion." },
  { icon: BriefcaseIcon, title: "Career Support", text: "Resume, interview practice and job-ready skills." },
];

/** Four-point trust strip shown on every page, just above the footer (client's layout). */
export default function FeatureStrip() {
  return (
    <section className="border-t border-slate-200 bg-slate-50" aria-label="Why Aarutrix">
      <div className="container-x grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200">
        {items.map(({ icon: Icon, title, text }, i) => (
          <div key={title} data-aos="fade-up" data-aos-delay={i * 100} className="flex items-start gap-3 lg:px-6 lg:first:pl-0">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">{title}</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-600">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
