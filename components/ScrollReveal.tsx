"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Lightweight "AOS" (animate on scroll): any element with data-aos="fade-up | fade-left | fade-right | zoom-in"
 * animates in once when it scrolls into view. Optional data-aos-delay="150" (ms) staggers items.
 * Elements stay visible if JavaScript is off (the hidden state only applies once <html> has .aos-ready),
 * and nothing animates for visitors who prefer reduced motion.
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      root.classList.remove("aos-ready");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          const delay = Number(el.dataset.aosDelay || 0);
          if (delay) el.style.transitionDelay = `${delay}ms`;
          el.classList.add("aos-in");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    const watch = () =>
      document.querySelectorAll<HTMLElement>("[data-aos]:not(.aos-in)").forEach((el) => io.observe(el));
    root.classList.add("aos-ready");
    watch();
    // pick up elements rendered later (client components, route changes)
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  return null;
}
