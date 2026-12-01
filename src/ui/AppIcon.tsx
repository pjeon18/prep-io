import { useId } from "react";

/* Prep's app icon: a white coffee mug on forest green, built like Pick Up's.
   Gradient tile (lighter top, deep bottom), a mint glow along the bottom edge,
   a top-left gloss, a feathered white rim, and a soft drop shadow under the
   glyph. The mug is a cup plus a stroked handle, two strokes of steam above it,
   and a smile cut into the cup so the steam and the smile read as a face. */

// glyph sits 2.5 right and 2 up of the tile centre's raw position, so the cup
// (not the cup plus handle) reads as centred
export const MUG = "M39.5 48h34a5 5 0 0 1 5 5v22a15 15 0 0 1-15 15h-14a15 15 0 0 1-15-15V53a5 5 0 0 1 5-5Z";
/** the handle: a tight half ellipse centred on the cup, its ends inside the cup so it joins with no gap */
export const HANDLE = "M77 58a8 10 0 0 1 0 20";
export const STEAM = ["M49.5 41.5C43.6 38.7 55.4 35.3 49.5 32.5", "M63.5 41.5C57.6 38.7 69.4 35.3 63.5 32.5"];
/** a smile cut out of the cup, under the steam */
export const SMILE = "M48.5 57.5q8 7.2 16 0";

export function AppIcon({ size = 88 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Prep" style={{ display: "block", flex: "none" }}>
      <defs>
        <linearGradient id={`bg${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="120">
          <stop stopColor="#5cc08c" />
          <stop offset=".44" stopColor="#1b7d4f" />
          <stop offset="1" stopColor="#0b5133" />
        </linearGradient>
        <radialGradient id={`vi${id}`} gradientUnits="userSpaceOnUse" cx="66" cy="130" r="74">
          <stop stopColor="#a6f2c8" stopOpacity=".75" />
          <stop offset="1" stopColor="#a6f2c8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`gl${id}`} gradientUnits="userSpaceOnUse" cx="34" cy="-6" r="102">
          <stop stopColor="#fff" stopOpacity=".5" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`gf${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="26" x2="0" y2="92">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6f6ed" />
        </linearGradient>
        <clipPath id={`cl${id}`}><rect width="120" height="120" rx="27.6" /></clipPath>
        <filter id={`rim${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.9" /></filter>
        <filter id={`ish${id}`} x="-40%" y="-60%" width="180%" height="220%"><feComponentTransfer in="SourceAlpha"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer><feGaussianBlur stdDeviation=".75" /><feOffset dy="1.2" result="sh" /><feFlood floodColor="#053a22" floodOpacity=".4" /><feComposite in2="sh" operator="in" /><feComposite in2="SourceAlpha" operator="in" result="inner" /><feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="inner" /></feMerge></filter>
        <filter id={`sh${id}`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.4" stdDeviation="2.4" floodColor="#053a22" floodOpacity=".42" /></filter>
      </defs>
      <g clipPath={`url(#cl${id})`}>
        <rect width="120" height="120" fill={`url(#bg${id})`} />
        <rect width="120" height="120" fill={`url(#vi${id})`} />
        <rect width="120" height="120" fill={`url(#gl${id})`} />
        <rect x="2.2" y="2.2" width="115.6" height="115.6" rx="25.8" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="4.1" filter={`url(#rim${id})`} />
      </g>
      {/* the glyph sits 2.5 below centre: the steam is light, so the cup carries the weight */}
      <g transform="translate(0 2.5)">
      <g filter={`url(#sh${id})`}>
        <path d={MUG} fill={`url(#gf${id})`} />
        <path d={HANDLE} fill="none" stroke={`url(#gf${id})`} strokeWidth="6.5" />
        {STEAM.map((d) => <path key={d} d={d} fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
      {/* the smile is painted with the tile's own gradients, so it reads as a hole */}
      <g fill="none" strokeWidth="3.6" strokeLinecap="round" filter={`url(#ish${id})`}>
        <path d={SMILE} stroke={`url(#bg${id})`} />
        <path d={SMILE} stroke={`url(#vi${id})`} />
        <path d={SMILE} stroke={`url(#gl${id})`} />
      </g>
      </g>
    </svg>
  );
}
