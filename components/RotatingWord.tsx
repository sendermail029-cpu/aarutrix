"use client";

import { useEffect, useState } from "react";

/** Cycles through a few words with a gentle slide-up. Stays on the first word if the user prefers reduced motion. */
export default function RotatingWord({ words, interval = 2600, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);

  // The longest word reserves the width so the line doesn't jump.
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <span className={`relative inline-grid align-bottom ${className}`} aria-live="polite">
      <span className="invisible col-start-1 row-start-1" aria-hidden>{longest}</span>
      <span key={i} className="rotating-word col-start-1 row-start-1">{words[i]}</span>
    </span>
  );
}
