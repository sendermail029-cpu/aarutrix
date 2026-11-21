/**
 * Animated hero background (pure CSS, no JS):
 *  - drifting blurred glow blobs in brand blue + accent orange
 *  - a faint grid that slowly pans, faded at the edges
 *  - small rising "pixel" squares, echoing the squares in the Aarutrix logo
 *  - a soft light sweep across the section
 * Animations stop automatically for users with "reduce motion" turned on.
 * Place inside a `relative overflow-hidden` section, before the content.
 */

// Fixed values (not Math.random) so server and client render identically.
const pixels = [
  { left: "6%", size: 10, delay: 0, duration: 14, color: "bg-accent-400" },
  { left: "14%", size: 6, delay: 5, duration: 11, color: "bg-brand-400" },
  { left: "23%", size: 8, delay: 2, duration: 16, color: "bg-brand-300" },
  { left: "35%", size: 5, delay: 8, duration: 12, color: "bg-accent-500" },
  { left: "47%", size: 9, delay: 3, duration: 15, color: "bg-brand-400" },
  { left: "58%", size: 6, delay: 10, duration: 13, color: "bg-brand-300" },
  { left: "66%", size: 11, delay: 1, duration: 18, color: "bg-brand-500" },
  { left: "74%", size: 7, delay: 6, duration: 12, color: "bg-accent-400" },
  { left: "83%", size: 9, delay: 4, duration: 16, color: "bg-brand-400" },
  { left: "91%", size: 6, delay: 9, duration: 14, color: "bg-brand-300" },
];

export default function HeroBackground() {
  return (
    <div aria-hidden className="hero-bg pointer-events-none absolute inset-0 overflow-hidden">
      {/* glow blobs */}
      <div className="hero-blob hero-blob-1 absolute -right-24 -top-32 h-[26rem] w-[26rem] rounded-full bg-brand-500/35 blur-3xl" />
      <div className="hero-blob hero-blob-2 absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-accent-500/25 blur-3xl" />
      <div className="hero-blob hero-blob-3 absolute left-1/2 top-1/3 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />

      {/* panning grid */}
      <div className="hero-grid absolute inset-0" />

      {/* light sweep */}
      <div className="hero-sweep absolute inset-y-0 -left-1/3 w-1/3" />

      {/* rising pixels */}
      {pixels.map((p, i) => (
        <span
          key={i}
          className={`hero-pixel absolute bottom-[-20px] rounded-[2px] ${p.color}`}
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
