import type { ReactNode } from "react";

/** Circles its contents in red pen, as if by hand: the loop overshoots where it starts, like a real pen circle. */
export function PenCircle({ children }: { children: ReactNode }) {
  return (
    <span className="pen-circle">
      {children}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path vectorEffect="non-scaling-stroke" d="M 62 4 C 30 1, 3 8, 4 21 C 5 34, 34 39, 58 37 C 84 35, 98 28, 96 17 C 94 6, 70 2, 44 5" />
      </svg>
    </span>
  );
}
