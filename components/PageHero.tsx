import Image from "next/image";
import Link from "next/link";
import HeroBackground from "./HeroBackground";

export default function PageHero({
  title,
  subtitle,
  crumbs = [],
  image = "/hero-students.jpg",
  animated = true,
}: {
  /** false = no moving background (glows, grid, squares) */
  animated?: boolean;
  title: string;
  subtitle?: string;
  crumbs?: { href?: string; label: string }[];
  /** Background photo (path in /public or full URL). Pass null for no photo. */
  image?: string | null;
}) {
  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover object-center" />
          {/* brand-blue tint: darker on the left so the text stays readable, lighter on the right to show the photo */}
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-900/85 to-brand-800/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 to-transparent" />
        </>
      )}
      {!image && <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800" />}
      {animated && <HeroBackground />}
      <div className="container-x relative py-20 md:py-28 lg:py-32">
        <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-brand-200" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <span>/</span>
              {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="max-w-3xl text-3xl text-white drop-shadow-sm sm:text-4xl md:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base text-brand-100 md:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}
