"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RotatingWord from "./RotatingWord";
import { ArrowIcon, CheckIcon, PhoneIcon, ShieldIcon } from "./Icons";
import { site, formatPhone, telLink } from "@/lib/site";

type Slide = {
  image: string;
  position?: string;
  badge: string;
  title: React.ReactNode;
  text: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string; icon?: "shield" | "phone" };
};

const slides: Slide[] = [
  {
    image: "/home-hero.jpg",
    position: "object-[70%_center]",
    badge: "Admissions open · Guntur & Markapur",
    title: (
      <>
        Learn skills that get you
        <br />
        <RotatingWord words={["hired.", "certified.", "job-ready."]} className="text-accent-400" />
      </>
    ),
    text: "Career programmes with training and an internship, taught by industry trainers.",
    primary: { href: "/courses", label: "Explore Programmes" },
    secondary: { href: "/pay-fees", label: "Student Fees", icon: "shield" },
  },
  {
    image: "/hero-students.jpg",
    badge: "Training + Internship",
    title: (
      <>
        Train first, then gain <span className="text-accent-400">real experience.</span>
      </>
    ),
    text: "After the training phase, work on practical projects in an internship with a mentor, and earn both certificates.",
    primary: { href: "/courses", label: "View Programmes" },
    secondary: { href: "/about", label: "About Aarutrix" },
  },
  {
    image: "/courses-hero.jpg",
    badge: "Easy fee payment",
    title: (
      <>
        Pay in <span className="text-accent-400">3 easy terms.</span>
      </>
    ),
    text: "Pay the full fee or split it into 3 terms with no extra charge. UPI, cards and net banking accepted.",
    primary: { href: "/courses", label: "See Course Fees" },
    secondary: { href: "/pay-fees", label: "Pay Student Fees", icon: "shield" },
  },
  {
    image: "/about-students.jpg",
    badge: "Online & offline classes",
    title: (
      <>
        Learn in <span className="text-accent-400">Guntur, Markapur</span> or online.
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
      className="relative overflow-hidden bg-brand-950 text-white"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* photos: all stacked, the active one fades in */}
      {slides.map((sl, n) => (
        <Image
          key={sl.image}
          src={sl.image}
          alt=""
          fill
          priority={n === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ${sl.position ?? "object-center"} ${n === i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-900/35" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/70 to-transparent" />

      <div className="container-x relative flex min-h-[560px] flex-col items-start justify-center py-16 text-left sm:min-h-[520px] md:py-20 lg:min-h-[560px]">
        <div key={i} aria-live="polite" className="w-full">
          <span className="fade-up fade-up-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-accent-400 backdrop-blur sm:px-4 sm:text-xs sm:tracking-[0.14em]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent-400" /> {s.badge}
          </span>
          <h1 className="fade-up fade-up-2 mt-6 max-w-4xl text-[2.4rem] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-[4.25rem]">
            {s.title}
          </h1>
          <p className="fade-up fade-up-3 mt-6 max-w-2xl text-lg leading-8 text-brand-100 md:text-xl md:leading-9">{s.text}</p>
          <div className="fade-up fade-up-4 mt-8 grid w-full grid-cols-1 gap-3 sm:flex sm:w-auto sm:flex-wrap">
            <Link href={s.primary.href} className="btn-accent w-full px-7 text-base sm:w-auto">
              {s.primary.label} <ArrowIcon className="h-4 w-4" />
            </Link>
            {s.secondary.href.startsWith("tel:") ? (
              <a href={s.secondary.href} className="btn-ghost-light w-full px-7 text-base backdrop-blur sm:w-auto">
                <PhoneIcon className="h-4 w-4" /> {s.secondary.label}
              </a>
            ) : (
              <Link href={s.secondary.href} className="btn-ghost-light w-full px-7 text-base backdrop-blur sm:w-auto">
                {s.secondary.icon === "shield" && <ShieldIcon className="h-4 w-4" />} {s.secondary.label}
              </Link>
            )}
          </div>
          <ul className="fade-up fade-up-5 mt-8 hidden flex-wrap gap-2.5 text-sm sm:flex">
            {["Training + internship", "Pay in 3 terms", "Online & offline classes"].map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-brand-100 backdrop-blur">
                <CheckIcon className="h-4 w-4 text-accent-400" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* controls */}
      <button
        type="button"
        onClick={() => go(i - 1)}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/25 md:grid"
      >
        <ArrowIcon className="h-5 w-5 rotate-180" />
      </button>
      <button
        type="button"
        onClick={() => go(i + 1)}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/25 md:grid"
      >
        <ArrowIcon className="h-5 w-5" />
      </button>
      <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
        {slides.map((sl, n) => (
          <button
            key={sl.image}
            type="button"
            onClick={() => go(n)}
            aria-label={`Go to slide ${n + 1} of ${slides.length}`}
            aria-current={n === i}
            className={`h-2.5 rounded-full transition-all ${n === i ? "w-8 bg-accent-400" : "w-2.5 bg-white/50 hover:bg-white/80"}`}
          />
        ))}
      </div>
    </section>
  );
}
