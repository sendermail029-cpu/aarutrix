import Image from "next/image";
import Link from "next/link";
import HomeCourseCard from "@/components/HomeCourseCard";
import { isRecent } from "@/components/CourseCard";
import HeroSlider from "@/components/HeroSlider";
import { getFeaturedCourses, type Course } from "@/lib/courses";
import { site, formatPhone, telLink } from "@/lib/site";
import {
  ArrowIcon, AwardIcon, BriefcaseIcon, LaptopIcon, PhoneIcon, PinIcon, ShieldIcon, UsersIcon,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

async function loadData() {
  try {
    return { courses: await getFeaturedCourses(12) };
  } catch (e) {
    console.error("Home: database not reachable", e);
    return { courses: [] as Course[] };
  }
}

const features = [
  { icon: UsersIcon, title: "Expert Trainers", text: "Learn from working professionals who teach what the industry actually uses." },
  { icon: LaptopIcon, title: "100% Practical", text: "Every class is hands-on with real projects, lab practice and assignments." },
  { icon: AwardIcon, title: "Certification", text: "Receive an Aarutrix course completion certificate after successful assessment." },
  { icon: BriefcaseIcon, title: "Placement Support", text: "Resume building, mock interviews and job/internship referrals." },
];

const steps = [
  { n: "01", title: "Choose a course", text: "Browse courses and check syllabus, duration and fee." },
  { n: "02", title: "Enter your details", text: "Just your name and mobile number. Pay the full fee or Term 1." },
  { n: "03", title: "Pay securely", text: "Pay online via UPI, cards or net banking through Airpay." },
  { n: "04", title: "Start learning", text: "Our team calls you within 24 hours with your batch details." },
];

export default async function HomePage() {
  const { courses } = await loadData();

  return (
    <>
      {/* Hero slider (4 slides) */}
      <HeroSlider />

      {/* Popular courses (client layout: compact 4-column cards) */}
      <section className="container-x py-14 md:py-16">
        <div data-aos="fade-up" className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl">Popular Courses</h2>
            <p className="mt-1 text-sm text-slate-500">Learn in-demand skills with training and an internship</p>
          </div>
          <Link href="/courses" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 transition-all hover:gap-2">
            View all courses <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((c, n) => (<div key={c.id} data-aos="fade-up" data-aos-delay={(n % 4) * 100} className="flex [&>article]:w-full"><HomeCourseCard course={c} isNew={n < 2 && isRecent(c)} /></div>))}
        </div>
        {!courses.length && <p className="mt-10 rounded-2xl bg-slate-50 p-8 text-center text-slate-500">New courses are coming soon. Call us for details.</p>}
      </section>

      {/* Features (below courses) – full-width photo background */}
      <section className="relative overflow-hidden bg-brand-950 py-20 md:py-24">
        <Image src="/why-library.jpg" alt="" fill sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950/95 via-brand-900/90 to-brand-800/85" />
        <div aria-hidden className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div aria-hidden className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />

        <div className="container-x relative">
          <div data-aos="fade-up" className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-400">
              Why Aarutrix
            </span>
            <h2 className="mt-4 text-3xl text-white md:text-5xl">Why learn with us</h2>
            <p className="mt-3 text-brand-100">Practical training, real projects and support until you are job-ready.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                data-aos="zoom-in"
                data-aos-delay={i * 120}
                className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
              >
                <span aria-hidden style={{ fontFamily: "Outfit, sans-serif" }} className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100 transition group-hover:text-brand-50">
                  0{i + 1}
                </span>
                <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-md transition group-hover:from-accent-400 group-hover:to-accent-600 group-hover:text-slate-900">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="relative mt-5 text-lg">{title}</h3>
                <p className="relative mt-2 text-sm leading-6 text-slate-600">{text}</p>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-600 to-accent-500 transition duration-300 group-hover:scale-x-100" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 py-20">
        <div className="container-x">
          <div data-aos="fade-up" className="text-center">
            <span className="eyebrow">Simple Enrollment</span>
            <h2 className="mt-3 text-3xl md:text-4xl">Enroll in 4 easy steps</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.n} data-aos="fade-up" data-aos-delay={i * 120} className="card relative p-6">
                <span className="text-4xl font-extrabold text-brand-100">{s.n}</span>
                <h3 className="mt-2 text-lg">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500">
            <ShieldIcon className="h-4 w-4 text-brand-700" /> Payments are processed securely by Airpay. We never store your card details.
          </p>
        </div>
      </section>

      {/* Branches */}
      <section className="container-x py-20">
        <div data-aos="fade-up" className="text-center">
          <span className="eyebrow">Visit Us</span>
          <h2 className="mt-3 text-3xl md:text-4xl">Our centres</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {site.offices.map((o, i) => (
            <div key={o.label} data-aos={i === 0 ? "fade-right" : "fade-left"} className="card flex gap-4 p-6">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-700 text-white"><PinIcon className="h-6 w-6" /></span>
              <div>
                <h3 className="text-lg">{o.label} – {o.city}</h3>
                <address className="mt-1 not-italic text-sm leading-6 text-slate-600">
                  {o.lines.map((l) => <span key={l} className="block">{l}</span>)}
                </address>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"
                >
                  Get directions <ArrowIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x pb-20">
        <div data-aos="zoom-in" className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-800 to-brand-950 px-6 py-12 text-center text-white md:px-16">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-accent-500/30 blur-3xl" />
          <h2 className="text-3xl text-white md:text-4xl">Not sure which course is right for you?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">Talk to our counsellor. We&apos;ll help you choose based on your goals and background.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-accent">Get Free Counselling</Link>
            <a href={telLink(site.phones[1])} className="btn-ghost-light"><PhoneIcon className="h-4 w-4" /> {formatPhone(site.phones[1])}</a>
          </div>
        </div>
      </section>
    </>
  );
}
