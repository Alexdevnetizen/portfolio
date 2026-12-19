import type { SVGProps } from "react";

/**
 * Geometric ALEX monogram mark: an outer square frame (top, left, bottom),
 * a crossing X from top-centre / top-right to bottom-right / bottom-centre,
 * a crossbar and a second short diagonal in the lower-left quadrant.
 */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="-4 -4 108 108"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      {...props}
    >
      {/* outer frame: top, left, bottom */}
      <path d="M100 0 H0 V100 H100" />
      {/* the X */}
      <path d="M50 0 L100 100" />
      <path d="M100 0 L50 100" />
      {/* long diagonal from the apex to the bottom-left corner */}
      <path d="M50 0 L0 100" />
      {/* crossbar */}
      <path d="M0 50 H75.5" />
      {/* short parallel diagonal in the lower-left quadrant */}
      <path d="M32.6 50 L8 100" />
    </svg>
  );
}
