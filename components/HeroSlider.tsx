"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RotatingWord from "./RotatingWord";
import { ArrowIcon, PhoneIcon, ShieldIcon } from "./Icons";
import { site, formatPhone, telLink } from "@/lib/site";

type Slide = {
  image: string;
  position?: string;
  /** mirror the photo so the people sit on the right, away from the text (only photos without lettering) */
  flip?: boolean;
  /** colour wash behind the text, left side */
  tint: string;
  thumb: string;
  badge: string;
  title: React.ReactNode;
  text: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string; icon?: "shield" | "phone" };
};

const slides: Slide[] = [
  {
    image: "/banner-hired.jpg",
    flip: true,
    tint: "from-orange-700 from-20% via-amber-600/75 via-45% to-transparent to-75%",
    thumb: "Learn skills that get you hired",
    badge: "Admissions open · Guntur & Markapur",
    title: (
      <>
        Learn skills that
        <br />
        get you <RotatingWord words={["hired.", "certified.", "job-ready."]} className="hl text-amber-200" />
      </>
    ),
    text: "Career programmes with training and an internship, taught by industry trainers.",
    primary: { href: "/courses", label: "Explore Programmes" },
    secondary: { href: "/pay-fees", label: "Student Fees", icon: "shield" },
  },
  {
    image: "/banner-internship.jpg",
    position: "object-[70%_center]",
    tint: "from-violet-900 from-20% via-purple-700/75 via-45% to-transparent to-75%",
    thumb: "Training + internship in every programme",
    badge: "Training + Internship",
    title: (
      <>
        Train first, then gain <span className="hl text-accent-400">real experience.</span>
      </>
    ),
    text: "After the training phase, work on practical projects in an internship with a mentor, and earn both certificates.",
    primary: { href: "/courses", label: "View Programmes" },
    secondary: { href: "/about", label: "About Aarutrix" },
  },
  {
    image: "/banner-fees.jpg",
    flip: true,
    tint: "from-teal-900 from-20% via-emerald-700/70 via-45% to-transparent to-75%",
    thumb: "Pay your fee in 3 easy terms",
    badge: "Easy fee payment",
    title: (
      <>
        Pay in <span className="hl text-accent-400">3 easy terms.</span>
      </>
    ),
    text: "Pay the full fee or split it into 3 terms with no extra charge. UPI, cards and net banking accepted.",
    primary: { href: "/courses", label: "See Course Fees" },
    secondary: { href: "/pay-fees", label: "Pay Student Fees", icon: "shield" },
  },
  {
    image: "/banner-classes.jpg",
    tint: "from-brand-950 from-20% via-brand-800/75 via-45% to-transparent to-75%",
    thumb: "Learn in Guntur, Markapur or online",
    badge: "Online & offline classes",
    title: (
      <>
        Learn in <span className="hl text-accent-400">Guntur, Markapur</span> or online.
      </>
    ),
    text: "Classroom training at Lalapet, Guntur and Markapur, or live online classes from home.",
    primary: { href: "/contact", label: "Visit or Contact Us" },
    secondary: { href: telLink(site.phones[0]), label: formatPhone(site.phones[0]), icon: "phone" },
  },
];

const INTERVAL = 6000;

export default function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), []);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (paused || reduced) return;
    const t = setTimeout(() => go(i + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, reduced, go]);

  const s = slides.at(i)!;

  return (
    <section
      className="bg-gradient-to-b from-slate-100 to-white pb-4 pt-5 md:pt-6"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container-x">
        {/* main banner */}
        <div className="relative overflow-hidden rounded-3xl bg-brand-950 text-white shadow-xl">
          {slides.map((sl, n) => (
            <Image
              key={sl.image}
              src={sl.image}
              alt=""
              fill
              priority={n === 0}
              sizes="(min-width: 1280px) 1216px, 100vw"
              className={`object-cover transition-opacity duration-1000 ${sl.position ?? "object-center"} ${sl.flip ? "-scale-x-100" : ""} ${n === i ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          {/* each slide's own colour wash on the left, photo stays bright on the right */}
          {slides.map((sl, n) => (
            <div key={`tint-${sl.image}`} className={`absolute inset-0 bg-gradient-to-r ${sl.tint} transition-opacity duration-1000 ${n === i ? "opacity-100" : "opacity-0"}`} />
          ))}
          {/* phones: text runs across the whole banner, so darken the whole photo a bit for readability */}
          <div className="absolute inset-0 bg-black/35 md:hidden" />

          <div className="relative flex min-h-[420px] flex-col justify-center px-6 py-12 sm:px-12 md:min-h-[400px] md:px-20">
            <div key={i} aria-live="polite" className="max-w-2xl">
              <span className="fade-up fade-up-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-white backdrop-blur sm:text-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-accent-400" /> {s.badge}
              </span>
              <h1 className="banner-title fade-up fade-up-2 mt-4 max-w-xl text-[2rem] text-white drop-shadow-sm sm:text-4xl lg:text-[2.9rem]">
                {s.title}
              </h1>
              <p className="fade-up fade-up-3 mt-4 max-w-md text-base leading-7 text-white/90 drop-shadow-sm md:text-lg">{s.text}</p>
              <div className="fade-up fade-up-4 mt-6 flex flex-wrap gap-3">
                <Link href={s.primary.href} className="btn-accent px-6">
                  {s.primary.label} <ArrowIcon className="h-4 w-4" />
                </Link>
                {s.secondary.href.startsWith("tel:") ? (
                  <a href={s.secondary.href} className="btn-ghost-light px-6 backdrop-blur">
                    <PhoneIcon className="h-4 w-4" /> {s.secondary.label}
                  </a>
                ) : (
                  <Link href={s.secondary.href} className="btn-ghost-light px-6 backdrop-blur">
                    {s.secondary.icon === "shield" && <ShieldIcon className="h-4 w-4" />} {s.secondary.label}
                  </Link>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => go(i - 1)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-800 shadow-lg transition hover:scale-105 md:grid"
          >
            <ArrowIcon className="h-5 w-5 rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-800 shadow-lg transition hover:scale-105 md:grid"
          >
            <ArrowIcon className="h-5 w-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {slides.map((sl, n) => (
              <button
                key={sl.image}
                type="button"
                onClick={() => go(n)}
                aria-label={`Go to slide ${n + 1} of ${slides.length}`}
                aria-current={n === i}
                className={`h-2 rounded-full transition-all ${n === i ? "w-7 bg-white" : "w-2 bg-white/50 hover:bg-white/80"}`}
              />
            ))}
          </div>
        </div>

        {/* thumbnail strip */}
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible">
          {slides.map((sl, n) => (
            <button
              key={sl.image}
              type="button"
              onClick={() => go(n)}
              aria-label={`Show slide: ${sl.thumb}`}
              className={`relative h-20 w-44 shrink-0 overflow-hidden rounded-xl text-left transition sm:h-24 sm:w-auto ${
                n === i ? "ring-2 ring-brand-600 ring-offset-2" : "opacity-80 hover:opacity-100"
              }`}
            >
              <Image src={sl.image} alt="" fill sizes="(min-width: 640px) 300px, 176px" className={`object-cover ${sl.position ?? "object-center"} ${sl.flip ? "-scale-x-100" : ""}`} />
              <span className={`absolute inset-0 bg-gradient-to-r ${sl.tint}`} />
              <span className="relative block p-3 text-xs font-semibold leading-snug text-white sm:text-sm">{sl.thumb}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
