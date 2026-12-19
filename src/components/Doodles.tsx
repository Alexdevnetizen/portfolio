import type { SVGProps } from "react";

export function Sparkle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M0 -11 Q1.5 -2 11 0 Q1.5 2 0 11 Q-1.5 2 -11 0 Q-1.5 -2 0 -11 Z" />
    </svg>
  );
}

export function FaceDoodle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M24 5 C36 5 43 14 43 25 C43 36 35 43 24 43 C13 43 5 36 5 25 C5 14 12 5 24 5 Z" />
      <path d="M13 17 Q17 11 24 12 Q30 10 35 17" />
      <circle cx="18" cy="24" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="30" cy="24" r="1.4" fill="currentColor" stroke="none" />
      <path d="M18 32 Q24 37 30 32" />
    </svg>
  );
}

export function HandArrow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 80 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 10 C 20 40, 40 50, 66 44" />
      <path d="M55 37 L68 44 L57 54" />
    </svg>
  );
}

/** A small hand-drawn person walking along a divider line. */
export function WalkerDivider() {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-6xl px-5 md:px-8">
      <div className="relative h-px bg-line">
        <svg
          viewBox="0 0 52 80"
          className="absolute -top-[68px] right-[12%] h-[72px] w-12 overflow-visible text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g>
            <circle cx="22" cy="14" r="7.5" />
            <path d="M24 21.5 Q26.5 22.5 28 21" />
            <circle cx="25" cy="13" r="1" fill="currentColor" stroke="none" />
            <path d="M21 22 L19 46" />
            <path d="M19.5 46 L31 46" />
            <path d="M20.5 29 L28 39 L31 45" />
            <path d="M20.5 29 L13 40 L10 46" />
            <path className="walker-leg-a" d="M31 46 L33 65 L37.5 65" />
            <path className="walker-leg-b" d="M29 46 L29.5 64 L34 64" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Hero illustration: a hand-drawn sketch of the two halves of the work —
 * a web app feeding an n8n workflow, a Python service and the final output —
 * plus a little figure walking a parcel along the baseline.
 */
export function HeroSketch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 520 470"
      fill="none"
      role="img"
      aria-label="A sketch of a web app sending data through an n8n workflow and a Python service into an inbox, with a small figure carrying a parcel along the bottom."
      {...props}
    >
      {/* soft tile behind the two top nodes */}
      <rect x="12" y="66" width="210" height="112" rx="20" fill="var(--paper)" />

      {/* wires */}
      <path d="M212 123 C 248 123, 262 67, 304 67" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M298 60 L306 67 L298 74" stroke="#111" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M402 104 C 412 150, 392 170, 402 214" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M395 206 L402 214 L409 206" stroke="#111" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M304 251 C 280 251, 268 301, 244 301" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M252 294 L244 301 L252 308" stroke="#111" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* travelling dots */}
      <circle r="3.6" fill="var(--accent)" className="motion-reduce:hidden">
        <animateMotion dur="3.4s" repeatCount="indefinite" path="M212 123 C 248 123, 262 67, 304 67" />
      </circle>
      <circle r="3.6" fill="var(--accent)" className="motion-reduce:hidden">
        <animateMotion dur="3.4s" begin="1.1s" repeatCount="indefinite" path="M402 104 C 412 150, 392 170, 402 214" />
      </circle>
      <circle r="3.6" fill="var(--accent)" className="motion-reduce:hidden">
        <animateMotion dur="3.4s" begin="2.2s" repeatCount="indefinite" path="M304 251 C 280 251, 268 301, 244 301" />
      </circle>

      {/* node A: web app */}
      <g>
        <rect x="25" y="90" width="188" height="74" rx="16" fill="#111" opacity="0.05" />
        <rect x="24" y="86" width="188" height="74" rx="16" fill="#fff" stroke="#e2dfda" strokeWidth="1.5" />
        <rect x="38" y="103" width="36" height="36" rx="9" fill="#111" />
        <path d="M49 115 L55 121 L49 127 M59 127 L65 127" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="84" y="118" className="font-display" fontSize="15" fontWeight="650" fill="#111">
          Web app
        </text>
        <text x="84" y="135" fontSize="10.5" fill="#6b6b6b" fontFamily="var(--font-dm-sans)">
          Next.js · Supabase
        </text>
      </g>

      {/* node B: n8n workflow */}
      <g>
        <rect x="305" y="34" width="198" height="74" rx="16" fill="#111" opacity="0.05" />
        <rect x="304" y="30" width="198" height="74" rx="16" fill="#fff" stroke="#e2dfda" strokeWidth="1.5" />
        <rect x="318" y="47" width="36" height="36" rx="9" fill="#e03d5a" />
        <path d="M338 55 L330 66 L336 66 L334 76 L343 64 L337 64 Z" fill="#fff" />
        <text x="364" y="62" className="font-display" fontSize="15" fontWeight="650" fill="#111">
          n8n workflow
        </text>
        <text x="364" y="79" fontSize="10.5" fill="#6b6b6b" fontFamily="var(--font-dm-sans)">
          AI steps · actions
        </text>
      </g>

      {/* node D: Python service */}
      <g>
        <rect x="305" y="218" width="198" height="74" rx="16" fill="#111" opacity="0.05" />
        <rect x="304" y="214" width="198" height="74" rx="16" fill="#fff" stroke="#e2dfda" strokeWidth="1.5" />
        <rect x="318" y="231" width="36" height="36" rx="9" fill="#10a37f" />
        <path d="M330 244 h12 M336 240 v4 M330 252 h12 M342 252 h0" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="336" cy="244" r="2.4" fill="#fff" />
        <text x="364" y="246" className="font-display" fontSize="15" fontWeight="650" fill="#111">
          Python service
        </text>
        <text x="364" y="263" fontSize="10.5" fill="#6b6b6b" fontFamily="var(--font-dm-sans)">
          score · enrich · store
        </text>
      </g>

      {/* node C: output */}
      <g>
        <rect x="41" y="268" width="204" height="74" rx="16" fill="#111" opacity="0.05" />
        <rect x="40" y="264" width="204" height="74" rx="16" fill="#fff" stroke="#e2dfda" strokeWidth="1.5" />
        <rect x="54" y="281" width="36" height="36" rx="9" fill="var(--accent)" />
        <path d="M63 293 h18 v11 h-18 z M63 293 l9 7 l9 -7" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <text x="100" y="296" className="font-display" fontSize="15" fontWeight="650" fill="#111">
          Your inbox
        </text>
        <text x="100" y="313" fontSize="10.5" fill="#6b6b6b" fontFamily="var(--font-dm-sans)">
          drafts · alerts
        </text>
      </g>

      {/* hand-written notes */}
      <text x="222" y="46" className="font-hand" fontSize="23" fill="var(--accent)" transform="rotate(-6 222 46)">
        ship it!
      </text>
      <text x="366" y="170" className="font-hand" fontSize="20" fill="var(--muted)" transform="rotate(4 366 170)">
        runs while I sleep
      </text>

      {/* sparkles */}
      <g className="doodle-float text-ink">
        <path
          d="M486 150 Q487 158 496 160 Q487 162 486 170 Q485 162 476 160 Q485 158 486 150 Z"
          fill="currentColor"
          opacity="0.55"
        />
      </g>
      <path
        d="M26 36 Q27 43 35 44 Q27 45 26 52 Q25 45 17 44 Q25 43 26 36 Z"
        fill="var(--accent)"
      />
      <path
        d="M262 352 Q263 358 270 359 Q263 360 262 366 Q261 360 254 359 Q261 358 262 352 Z"
        fill="var(--accent)"
        opacity="0.8"
      />

      {/* ground line */}
      <path d="M24 436 Q260 430 496 436" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />

      {/* walking figure carrying a parcel */}
      <g transform="translate(214 354)">
        <circle cx="20" cy="10" r="8" stroke="#111" strokeWidth="2" />
        <circle cx="23" cy="9" r="1.1" fill="#111" />
        <path d="M20 18 L20 46" stroke="#111" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 26 L7 35" stroke="#111" strokeWidth="2" strokeLinecap="round" />
        <g className="doodle-wave">
          <path d="M20 26 L42 32" stroke="#111" strokeWidth="2" strokeLinecap="round" />
          <rect x="42" y="22" width="24" height="18" rx="2" fill="#fff" stroke="#111" strokeWidth="2" />
          <path d="M42 25 L54 34 L66 25" stroke="#111" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <path className="walker-leg-a" d="M20 46 L12 74" stroke="#111" strokeWidth="2" strokeLinecap="round" />
        <path className="walker-leg-b" d="M20 46 L29 74" stroke="#111" strokeWidth="2" strokeLinecap="round" />
      </g>
      <text x="338" y="410" className="font-hand" fontSize="20" fill="var(--muted)" transform="rotate(-2 338 410)">
        on its way
      </text>
    </svg>
  );
}
