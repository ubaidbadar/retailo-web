import type { SVGProps } from 'react';

const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}z`;

/** An invitation card with a shop front rising out of its envelope, and a "join" badge. Decorative only. */
export default function InviteArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" {...props}>
      <ellipse cx="80" cy="110" rx="54" ry="6" className="fill-art-sand" />
      <circle cx="80" cy="58" r="46" className="fill-primary-soft" />
      <path d={sparkle(24, 34, 7)} className="fill-art-saffron" />
      <path d={sparkle(140, 18, 5)} className="fill-art-chili opacity-70" />
      <path d={sparkle(144, 96, 5)} className="fill-primary opacity-60" />
      <circle cx="18" cy="86" r="3" className="fill-art-leaf opacity-70" />

      <rect x="34" y="44" width="92" height="60" rx="8" className="fill-sunken stroke-primary/30" strokeWidth="1.5" />
      <rect x="46" y="18" width="68" height="60" rx="6" className="fill-surface stroke-primary/30" strokeWidth="1.5" />
      {/* The shop front */}
      <path d="M66 27h28l5 9a4.75 4.75 0 0 1-9.5 0a4.75 4.75 0 0 1-9.5 0a4.75 4.75 0 0 1-9.5 0a4.75 4.75 0 0 1-9.5 0z" className="fill-primary" />
      <path d="M64 43h32v14H64z" className="fill-primary" />
      <rect x="84" y="46" width="8" height="11" className="fill-surface" />
      <rect x="68" y="46" width="12" height="6" className="fill-art-saffron" />
      <path d="M34 60 80 86l46-26v36a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8z" className="fill-surface stroke-primary/30" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M36 101 68 79M124 101 92 79" className="stroke-primary/30" strokeWidth="1.5" strokeLinecap="round" />

      <circle cx="122" cy="38" r="13" className="fill-art-saffron" />
      <path d="M122 32v12M116 38h12" fill="none" strokeWidth="2.6" strokeLinecap="round" className="stroke-surface" />
    </svg>
  );
}
