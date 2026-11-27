import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { CourseImage } from "@/components/CourseCard";
import PayNowButton from "@/components/PayNowButton";
import { getCourseBySlug, finalPrice, inr, lines, parseSyllabus, feeIncludes, internshipPoints, termPlan } from "@/lib/courses";
import { site, formatPhone, telLink } from "@/lib/site";
import { AwardIcon, BookIcon, BriefcaseIcon, CheckIcon, ClockIcon, LaptopIcon, PhoneIcon, ShieldIcon, UsersIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Course not found" };
  return { title: course.title, description: course.short_description };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const price = finalPrice(course);
  const discounted = price < Number(course.price);
  const highlights = lines(course.highlights);
  const syllabus = parseSyllabus(course.syllabus);
  const facts = [
    { icon: ClockIcon, label: "Duration", value: course.duration },
    { icon: LaptopIcon, label: "Mode", value: course.mode },
    { icon: UsersIcon, label: "Level", value: course.level },
    { icon: BookIcon, label: "Language", value: course.language },
    ...(course.includes_internship
      ? [{ icon: BriefcaseIcon, label: "Internship", value: course.internship_duration || "Included" }]
      : []),
  ].filter((f) => f.value);
  const hasInternship = Boolean(course.includes_internship);
  const includes = feeIncludes(course);
  const terms = termPlan(course);

  return (
    <>
      <PageHero
        title={course.title}
        subtitle={course.short_description}
        crumbs={[{ href: "/courses", label: "Course Details" }, { label: course.category }]}
      />

      <section className="container-x grid gap-10 py-12 lg:grid-cols-3 lg:py-16">
        <div className="lg:col-span-2">
          <div className={`grid grid-cols-2 gap-3 ${facts.length > 4 ? "sm:grid-cols-3 xl:grid-cols-5" : "sm:grid-cols-4"}`}>
            {facts.map(({ icon: Icon, label, value }, i) => (
              <div
                key={label}
                className={`rounded-2xl border border-slate-200 p-4 ${i === facts.length - 1 && facts.length % 2 === 1 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <Icon className="h-5 w-5 text-brand-700" />
                <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
                <p className="text-sm font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-2xl">About this course</h2>
          <div className="mt-3 space-y-4 leading-7 text-slate-700">
            {lines(course.description).map((p, i) => <p key={i}>{p}</p>)}
          </div>

          {highlights.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl">What you get</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {highlights.map((h) => (
                  <li key={h} className="flex gap-3 rounded-xl bg-brand-50/60 p-3 text-sm font-medium text-slate-800">
                    <CheckIcon className="h-5 w-5 shrink-0 text-brand-700" /> {h}
                  </li>
                ))}
              </ul>
            </>
          )}

          {hasInternship && (
            <section className="mt-10 overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
              <div className="p-6 md:p-8">
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  <BriefcaseIcon className="h-4 w-4" /> Internship included
                </span>
                <h2 className="mt-4 text-2xl">Training + Internship programme</h2>
                <p className="mt-2 leading-7 text-slate-700">
                  This is a complete career programme. After the training phase, you continue with an internship
                  {course.internship_duration ? <> of <strong>{course.internship_duration}</strong></> : null} where you apply what you learned
                  on practical project work. The course fee shown on this page covers <strong>both the training and the internship</strong>.
                  There is no separate or hidden fee for the internship.
                </p>

                <ol className="mt-6 grid gap-4 md:grid-cols-3">
                  {[
                    { step: "Phase 1", title: "Training", text: `Instructor-led classes${course.duration ? ` for ${course.duration}` : ""}, with lab practice, assignments and projects.` },
                    { step: "Phase 2", title: "Internship", text: `${course.internship_duration ? `${course.internship_duration} of ` : ""}hands-on project work with mentor guidance and reviews.` },
                    { step: "Phase 3", title: "Certification & career support", text: "Course and internship certificates, resume preparation and interview practice." },
                  ].map((p) => (
                    <li key={p.step} className="rounded-2xl border border-emerald-100 bg-white p-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">{p.step}</span>
                      <p className="mt-1 font-semibold text-slate-900">{p.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{p.text}</p>
                    </li>
                  ))}
                </ol>

                <h3 className="mt-6 text-base">During the internship you will</h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {internshipPoints(course).map((t) => (
                    <li key={t} className="flex gap-2.5 text-sm text-slate-700">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-xs leading-5 text-slate-500">
                  The internship is a learning internship and is unpaid unless a stipend is specifically mentioned for this course. It is
                  meant to build practical experience and does not guarantee a job. See our{" "}
                  <Link href="/terms-and-conditions" className="underline">Terms &amp; Conditions</Link>.
                </p>
              </div>
            </section>
          )}

          <section className="mt-10 rounded-3xl border border-slate-200 p-6 md:p-8">
            <h2 className="text-2xl">What your fee includes</h2>
            <p className="mt-1 text-sm text-slate-500">
              Total {hasInternship ? "programme" : "course"} fee of <strong className="text-slate-800">{inr(price)}</strong>. This is the full amount payable, with no hidden charges
              {terms ? <>, payable in full or in 3 terms ({terms.map((t) => inr(t)).join(" + ")})</> : null}.
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {includes.map((t) => (
                <li key={t} className="flex gap-3 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-800">
                  <CheckIcon className="h-5 w-5 shrink-0 text-brand-700" /> {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              No physical goods are shipped. How and when the programme starts after payment is explained in our{" "}
              <Link href="/delivery-policy" className="underline">Course Delivery Policy</Link>. Cancellations and refunds follow our{" "}
              <Link href="/refund-policy" className="underline">Refund &amp; Cancellation Policy</Link>.
            </p>
          </section>

          {syllabus.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl">Syllabus</h2>
              <div className="mt-4 space-y-3">
                {syllabus.map((m, i) => (
                  <details key={i} className="group rounded-2xl border border-slate-200 bg-white" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-semibold text-slate-900">
                      <span className="flex items-center gap-3">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-700 text-xs font-bold text-white">{String(i + 1).padStart(2, "0")}</span>
                        {m.title}
                      </span>
                      <span className="text-sm text-slate-400 transition group-open:rotate-45">＋</span>
                    </summary>
                    <ul className="space-y-2 border-t border-slate-100 px-4 py-3 pl-[3.75rem] text-sm text-slate-600">
                      {m.topics.map((t) => <li key={t} className="list-disc">{t}</li>)}
                    </ul>
                  </details>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card overflow-hidden">
            <div className="aspect-[16/10]"><CourseImage course={course} /></div>
            <div className="p-6">
              <p className="text-sm font-medium text-slate-500">{hasInternship ? "Programme fee (Training + Internship)" : "Course fee"}</p>
              <div className="mt-1 flex items-end gap-2">
                <span className="text-3xl font-extrabold text-slate-900">{inr(price)}</span>
                {discounted && <span className="pb-1 text-slate-400 line-through">{inr(Number(course.price))}</span>}
              </div>
              <p className="mt-1 text-xs text-slate-500">Full amount payable. No hidden charges.</p>
              {terms && (
                <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                  <p className="text-sm font-bold text-slate-900">Pay in 3 terms – no extra charge</p>
                  <ol className="mt-2 space-y-2 text-sm">
                    {terms.map((t, i) => (
                      <li key={i} className="flex items-start justify-between gap-3">
                        <span>
                          <span className="font-semibold text-slate-800">Term {i + 1}</span>
                          <span className="block text-xs text-slate-500">{site.termDue[i]}</span>
                        </span>
                        <span className="font-bold text-slate-900">{inr(t)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <div className="mt-5">
                <PayNowButton
                  slug={course.slug}
                  title={course.title}
                  fee={price}
                  terms={terms}
                  due={site.termDue}
                  branches={site.offices.map((o) => o.city)}
                />
              </div>
              <a href={telLink(site.phones[0])} className="btn-outline mt-3 w-full">
                <PhoneIcon className="h-4 w-4" /> Call {formatPhone(site.phones[0])}
              </a>
              <ul className="mt-5 space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><ShieldIcon className="h-4 w-4 text-brand-700" /> Secure payment via Airpay</li>
                {hasInternship && (
                  <li className="flex items-center gap-2 font-semibold text-emerald-700">
                    <BriefcaseIcon className="h-4 w-4" /> Internship included{course.internship_duration ? ` (${course.internship_duration})` : ""}
                  </li>
                )}
                <li className="flex items-center gap-2"><AwardIcon className="h-4 w-4 text-brand-700" /> {hasInternship ? "Course + internship certificates" : "Certificate on completion"}</li>
              </ul>
              <p className="mt-4 text-xs text-slate-500">
                By enrolling you agree to our <Link href="/terms-and-conditions" className="underline">Terms</Link> and{" "}
                <Link href="/refund-policy" className="underline">Refund Policy</Link>.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
