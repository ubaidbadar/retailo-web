import type { SVGProps } from 'react';

// A four-point sparkle centred on (x, y).
const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}z`;

const TICKET_ROWS = [114, 136, 158, 180];

/**
 * The drawing beside the sign-in forms: a shop front with shelves, a tin of paint, a bill and a
 * WhatsApp chat. Decorative only. Colors are theme tokens (the art-* group in index.css).
 */
export default function AuthArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 520 460" aria-hidden="true" {...props}>
      {/* Accents */}
      <circle cx="468" cy="58" r="11" className="fill-art-rice" />
      <circle cx="30" cy="196" r="6" className="fill-art-saffron opacity-50" />
      <path d={sparkle(196, 74, 11)} className="fill-art-saffron" />
      <path d={sparkle(338, 52, 7)} className="fill-primary opacity-60" />
      <path d={sparkle(470, 392, 9)} className="fill-art-saffron" />
      <path d={sparkle(30, 300, 6)} className="fill-art-chili opacity-70" />

      {/* Ground */}
      <ellipse cx="258" cy="378" rx="214" ry="18" className="fill-art-sand" />

      {/* Bill */}
      <g transform="rotate(-8 102 145)">
        <rect x="45" y="77" width="124" height="150" rx="12" className="fill-ink opacity-5" />
        <rect x="40" y="70" width="124" height="150" rx="12" className="fill-surface stroke-border" strokeWidth="1.5" />
        <path d="M40 100V82a12 12 0 0 1 12-12h100a12 12 0 0 1 12 12v18z" className="fill-primary-soft" />
        <rect x="54" y="81" width="54" height="9" rx="4.5" className="fill-primary opacity-50" />
        <circle cx="148" cy="85" r="9" className="fill-art-leaf" />
        <path d="m144 85 3 3 5-6" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-surface" />
        {TICKET_ROWS.map((y) => (
          <g key={y}>
            <circle cx="58" cy={y + 4} r="4" className="fill-art-saffron" />
            <rect x="68" y={y} width="58" height="8" rx="4" className="fill-sunken" />
            <rect x="134" y={y} width="18" height="8" rx="4" className="fill-border" />
          </g>
        ))}
        <rect x="54" y="202" width="98" height="2" className="fill-border" />
      </g>

      {/* A tin of paint */}
      <ellipse cx="99" cy="362" rx="38" ry="7" className="fill-art-sand" />
      <path d="M72 304a27 27 0 0 1 54 0" fill="none" strokeWidth="3" className="stroke-border-strong" />
      <path d="M70 306h58v48a6 6 0 0 1-6 6H76a6 6 0 0 1-6-6z" className="fill-art-saffron" />
      <rect x="66" y="300" width="66" height="10" rx="4" className="fill-border-strong" />
      <path d="M78 310v14a5 5 0 0 0 10 0v-6a4 4 0 0 1 8 0v18a5 5 0 0 0 10 0v-26z" className="fill-art-chili" />

      {/* Phone with a WhatsApp chat */}
      <g transform="rotate(7 431 215)">
        <rect x="372" y="108" width="118" height="214" rx="20" className="fill-ink" />
        <rect x="380" y="122" width="102" height="186" rx="13" className="fill-surface" />
        <circle cx="394" cy="137" r="7" className="fill-art-leaf" />
        <rect x="406" y="133" width="44" height="8" rx="4" className="fill-sunken" />
        <rect x="388" y="156" width="62" height="20" rx="8" className="fill-sunken" />
        <rect x="410" y="184" width="64" height="30" rx="8" className="fill-art-chat" />
        <rect x="388" y="222" width="52" height="20" rx="8" className="fill-sunken" />
        <rect x="404" y="250" width="70" height="20" rx="8" className="fill-art-chat" />
        <rect x="388" y="280" width="40" height="18" rx="9" className="fill-sunken" />
        <circle cx="400" cy="289" r="2.2" className="fill-muted" />
        <circle cx="408" cy="289" r="2.2" className="fill-muted" />
        <circle cx="416" cy="289" r="2.2" className="fill-muted" />
      </g>
      <circle cx="486" cy="112" r="20" className="fill-art-chili" />
      <path d="M486 121.5l-8.6-8.7a5.6 5.6 0 0 1 8.6-7.1a5.6 5.6 0 0 1 8.6 7.1z" className="fill-surface" />

      {/* The shop: awning, shelves behind the window, and the door */}
      <rect x="168" y="204" width="184" height="160" rx="8" className="fill-surface stroke-border" strokeWidth="1.5" />
      <rect x="184" y="250" width="92" height="74" rx="6" className="fill-primary-soft" />
      <rect x="184" y="284" width="92" height="4" className="fill-primary opacity-40" />
      <rect x="194" y="264" width="14" height="20" rx="2" className="fill-art-saffron" />
      <rect x="213" y="258" width="12" height="26" rx="2" className="fill-art-leaf" />
      <rect x="230" y="268" width="16" height="16" rx="2" className="fill-art-chili" />
      <rect x="251" y="262" width="12" height="22" rx="2" className="fill-primary" />
      <circle cx="202" cy="307" r="8" className="fill-art-rice" />
      <rect x="216" y="300" width="22" height="15" rx="2" className="fill-primary opacity-60" />
      <rect x="244" y="296" width="16" height="19" rx="2" className="fill-art-saffron" />
      <rect x="292" y="250" width="44" height="114" rx="4" className="fill-primary-hover" />
      <rect x="299" y="258" width="30" height="46" rx="3" className="fill-primary-soft opacity-70" />
      <circle cx="328" cy="316" r="3" className="fill-art-saffron" />
      <rect x="156" y="358" width="208" height="12" rx="4" className="fill-primary-hover" />
      <path d="M178 162h164l24 48H154z" className="fill-primary" />
      <path d="M211 162h33l-6 48h-42zM277 162h33l14 48h-42z" className="fill-surface opacity-80" />
      <path d="M154 210h42.4a21.2 21.2 0 0 1-42.4 0zM238.8 210h42.4a21.2 21.2 0 0 1-42.4 0zM323.6 210H366a21.2 21.2 0 0 1-42.4 0z" className="fill-primary" />
      <path d="M196.4 210h42.4a21.2 21.2 0 0 1-42.4 0zM281.2 210h42.4a21.2 21.2 0 0 1-42.4 0z" className="fill-surface stroke-border" />
      <rect x="212" y="126" width="96" height="28" rx="8" className="fill-ink" />
      <rect x="226" y="137" width="68" height="6" rx="3" className="fill-surface opacity-80" />
    </svg>
  );
}
