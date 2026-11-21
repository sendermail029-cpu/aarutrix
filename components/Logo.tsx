import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  /** "full" = icon + "Aarutrix Digital Solutions & Services"; "icon" = the A + cap mark only */
  variant?: "full" | "icon";
  /** Set on dark backgrounds: puts the logo on a white tile so its navy text stays readable */
  onDark?: boolean;
  href?: string;
  className?: string;
};

export default function Logo({ variant = "full", onDark = false, href = "/", className = "" }: LogoProps) {
  const img =
    variant === "icon" ? (
      <Image src="/logo-icon.png" alt="Aarutrix" width={512} height={512} className="h-full w-auto" priority />
    ) : (
      <Image
        src="/logo.png"
        alt="Aarutrix Digital Solutions & Services"
        width={947}
        height={361}
        className="h-full w-auto"
        priority
      />
    );

  return (
    <Link
      href={href}
      aria-label="Aarutrix home"
      className={`inline-flex shrink-0 items-center ${onDark ? "rounded-xl bg-white p-1.5 shadow-sm" : ""} ${className}`}
    >
      {img}
    </Link>
  );
}
