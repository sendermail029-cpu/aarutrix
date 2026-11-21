import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import AboutHero from "@/components/AboutHero";
import { site } from "@/lib/site";
import { ArrowIcon, AwardIcon, BookIcon, BriefcaseIcon, CheckIcon, LaptopIcon, PinIcon, UsersIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "About Us",
  description: `About ${site.name} – practical skill training centres in Guntur and Markapur.`,
};

const values = [
  { icon: LaptopIcon, title: "Learn by doing", text: "Lab-based classes where you build real projects, not just watch slides." },
  { icon: UsersIcon, title: "Personal attention", text: "Small batches so every student gets doubts cleared on the spot." },
  { icon: AwardIcon, title: "Recognised certificate", text: "Course completion certificate after successful assessment." },
  { icon: BriefcaseIcon, title: "Career support", text: "Resume, interview practice and referrals for jobs and internships." },
];

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      {/* Who we are */}
      <section className="py-16 md:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Photo side */}
          <div className="relative order-last lg:order-first lg:col-span-5">
            <div className="absolute -left-4 -top-4 h-full w-full rounded-3xl bg-gradient-to-br from-brand-100 to-accent-400/30" aria-hidden />
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-xl sm:aspect-[4/3] lg:aspect-[4/5]">
              <Image
                src="/about-students.jpg"
                alt="Students learning together on laptops"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/50 via-transparent to-transparent" />
            </div>

            {/* floating badges */}
            <div className="absolute -bottom-6 left-6 right-6 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card sm:left-auto sm:right-6 sm:w-72">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-700 text-white">
                <PinIcon className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold text-slate-900">2 training centres</p>
                <p className="text-xs text-slate-500">Lalapet, Guntur &amp; Markapur</p>
              </div>
            </div>
            <div className="absolute -top-5 right-6 hidden items-center gap-2 rounded-full bg-accent-500 px-4 py-2 text-xs font-bold text-slate-900 shadow-lg sm:flex">
              <LaptopIcon className="h-4 w-4" /> Online &amp; offline classes
            </div>
          </div>

          {/* Text side */}
          <div className="lg:col-span-7">
            <span className="eyebrow">Who we are</span>
            <h2 className="mt-4 text-3xl leading-tight md:text-4xl lg:text-[2.75rem]">
              Skill training that leads to <span className="text-brand-700">real careers</span>
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-700">
              <strong className="text-slate-900">{site.name}</strong> helps students, graduates, job seekers and working
              professionals learn in-demand computer and digital skills through practical, instructor-led courses.
            </p>
            <p className="mt-4 leading-7 text-slate-600">
              Every programme is built around what employers and clients actually need, combining concept classes with
              hands-on practice, assignments and projects, so you finish with skills you can use from day one.
            </p>

            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {["Offline classes in Guntur & Markapur", "Online live classes", "Weekday & weekend batches", "Secure online fee payment"].map((t) => (
                <li key={t} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="btn-primary">
                Explore our courses <ArrowIcon className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-outline">Talk to us</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why learn with us */}
      <section className="bg-slate-50 py-16 md:py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Why Aarutrix</span>
            <h2 className="mt-4 text-3xl md:text-4xl">Why students choose us</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl"
              >
                <span className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100 transition group-hover:text-brand-50" aria-hidden>
                  0{i + 1}
                </span>
                <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-brand-700 text-white shadow-md transition group-hover:bg-accent-500 group-hover:text-slate-900">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="relative mt-5 text-lg">{title}</h3>
                <p className="relative mt-2 text-sm leading-6 text-slate-600">{text}</p>
                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-600 to-accent-500 transition duration-300 group-hover:scale-x-100" />
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Mission & vision */}
      <section className="py-16 md:py-20">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 to-brand-700 p-8 text-white md:p-10">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" aria-hidden />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><BookIcon className="h-6 w-6" /></span>
            <h3 className="mt-5 text-2xl text-white">Our Mission</h3>
            <p className="mt-3 leading-7 text-brand-100">
              To make quality, job-oriented skill training affordable and accessible for students in Andhra Pradesh, in
              both towns and cities.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-accent-400/40 bg-gradient-to-br from-amber-50 to-white p-8 md:p-10">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent-400/20 blur-2xl" aria-hidden />
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent-500 text-slate-900"><AwardIcon className="h-6 w-6" /></span>
            <h3 className="mt-5 text-2xl">Our Vision</h3>
            <p className="mt-3 leading-7 text-slate-700">
              To be the most trusted name for practical digital skills, known for the success of our students.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
