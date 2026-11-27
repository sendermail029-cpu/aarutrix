import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user-auth";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import EnrollForm from "@/components/EnrollForm";
import { getCourseBySlug, finalPrice, inr, feeIncludes, termPlan } from "@/lib/courses";
import { site } from "@/lib/site";
import { CheckIcon, ShieldIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Enroll", robots: { index: false } };

export default async function EnrollPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/enroll/${slug}`)}`);
  const price = finalPrice(course);
  const terms = termPlan(course);

  return (
    <>
      <PageHero
        title="Enroll & Pay"
        subtitle="Fill in your details. You'll be redirected to Airpay's secure page to complete the payment."
        crumbs={[{ href: "/courses", label: "Course Details" }, { href: `/courses/${course.slug}`, label: course.title }, { label: "Enroll" }]}
      />
      <section className="container-x grid gap-8 py-12 lg:grid-cols-3">
        <div className="card p-6 md:p-8 lg:col-span-2">
          <EnrollForm
            me={{ name: user.name, email: user.email, phone: user.phone }}
            slug={course.slug}
            branches={site.offices.map((o) => o.city)}
            plan={{ full: price, terms: terms, due: site.termDue }}
          />
        </div>
        <aside className="card h-fit p-6">
          <h2 className="text-lg">Order summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><span className="text-slate-500">Course</span><span className="text-right font-semibold text-slate-900">{course.title}</span></div>
            {course.duration && <div className="flex justify-between"><span className="text-slate-500">Duration</span><span>{course.duration}</span></div>}
            {course.mode && <div className="flex justify-between"><span className="text-slate-500">Mode</span><span>{course.mode}</span></div>}
            {Boolean(course.includes_internship) && (
              <div className="flex justify-between"><span className="text-slate-500">Internship</span><span className="font-semibold text-emerald-700">{course.internship_duration || "Included"}</span></div>
            )}
            {price < Number(course.price) && (
              <div className="flex justify-between"><span className="text-slate-500">Regular fee</span><span className="line-through">{inr(Number(course.price))}</span></div>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="font-semibold text-slate-900">Total programme fee</span>
            <span className="text-2xl font-extrabold text-brand-700">{inr(price)}</span>
          </div>
          {terms && (
            <p className="mt-2 text-xs text-slate-500">
              Or pay in 3 terms: {terms.map((t) => inr(t)).join(" + ")}. Choose the option in the form.
            </p>
          )}
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">This fee includes</p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
              {feeIncludes(course).map((t) => (
                <li key={t} className="flex gap-2"><CheckIcon className="h-4 w-4 shrink-0 text-brand-700" /> {t}</li>
              ))}
            </ul>
          </div>
          <p className="mt-5 flex gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <ShieldIcon className="h-4 w-4 shrink-0 text-brand-700" />
            Payments are processed by Airpay over an encrypted connection. Card details are never stored on our servers.
          </p>
        </aside>
      </section>
    </>
  );
}
