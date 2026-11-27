import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, AwardIcon, CheckIcon, ClockIcon, LaptopIcon, UsersIcon } from "./Icons";
import { site } from "@/lib/site";

/**
 * About-page-only hero: light split layout with a photo collage.
 * Deliberately different from the dark banner (PageHero) used on the other pages.
 */
export default function AboutHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
      {/* dotted pattern + soft moving colour */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgb(29_63_216/0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]"
      />
      <div aria-hidden className="hero-blob hero-blob-1 pointer-events-none absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-brand-200/50 blur-3xl" />
      <div aria-hidden className="hero-blob hero-blob-2 pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl" />

      <div className="container-x relative grid items-center gap-14 py-16 md:py-20 lg:grid-cols-2 lg:py-24">
        {/* Text */}
        <div>
          <nav className="flex items-center gap-2 text-sm text-slate-500" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-700">Home</Link>
            <span>/</span>
            <span className="font-semibold text-brand-700">About Us</span>
          </nav>

          <h1 className="mt-5 text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">
            Learning that turns into a{" "}
            <span className="relative inline-block text-brand-700">
              career
              {/* orange swoosh, like the one in the logo */}
              <svg aria-hidden viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-accent-500">
                <path d="M2 15 C 60 3, 140 3, 198 12" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            {site.tagline}. Classroom and live online training at our centres in Lalapet, Guntur and Markapur.
          </p>

          <ul className="mt-7 flex flex-wrap gap-2.5">
            {[
              { icon: LaptopIcon, t: "Online & offline" },
              { icon: ClockIcon, t: "Weekday & weekend batches" },
              { icon: AwardIcon, t: "Certificate on completion" },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                <Icon className="h-4 w-4 text-brand-700" /> {t}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/courses" className="btn-primary text-base">
              Explore courses <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-outline text-base">Visit our centre</Link>
          </div>
        </div>

        {/* Photo collage */}
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="grid grid-cols-5 grid-rows-2 gap-4">
            <div className="relative col-span-3 row-span-2 min-h-[22rem] overflow-hidden rounded-[2rem] shadow-xl sm:min-h-[28rem]">
              <Image src="/about-collage-main.jpg" alt="Trainer explaining a project plan to students" fill priority sizes="(min-width:1024px) 30vw, 60vw" className="object-cover" />
            </div>
            <div className="relative col-span-2 overflow-hidden rounded-[1.5rem] rounded-tr-[4rem] shadow-lg">
              <Image src="/about-collage-top.jpg" alt="Instructor teaching a group" fill sizes="(min-width:1024px) 20vw, 40vw" className="object-cover" />
            </div>
            <div className="relative col-span-2 overflow-hidden rounded-[1.5rem] rounded-br-[4rem] shadow-lg">
              <Image src="/about-collage-lab.jpg" alt="Students working on computers in a lab" fill sizes="(min-width:1024px) 20vw, 40vw" className="object-cover" />
            </div>
          </div>

          {/* logo badge */}
          <div className="absolute left-3 top-3 grid h-14 w-14 place-items-center rounded-2xl bg-white p-1.5 shadow-card sm:-left-8 sm:top-8 sm:h-20 sm:w-20 sm:p-2">
            <Image src="/logo-icon.png" alt="" width={64} height={64} />
          </div>

          {/* info card */}
          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-white p-4 pr-6 shadow-card sm:left-10">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-500 text-slate-900">
              <UsersIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900">Small, focused batches</p>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <CheckIcon className="h-3.5 w-3.5 text-green-600" /> Doubts cleared on the spot
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
