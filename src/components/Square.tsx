import type { CSSProperties, ReactNode } from "react";

/**
 * A letter in a crossword square. With `flip`, it rolls in over its blank
 * square, `delay` ms from when its word is found, from top to bottom or, if
 * `isSideways`, from left to right (globals.css .square-flip).
 */
export function Square({ letter, number, flip = false, delay = 0, isSideways = false }: { letter: string; number?: ReactNode; flip?: boolean; delay?: number; isSideways?: boolean }) {
  const corner = number !== undefined && <span className="square-number">{number}</span>;
  const face = (
    <span className="square-face" aria-hidden="true">
      {corner}
      {letter}
    </span>
  );
  return (
    <span className="square">
      {flip ? (
        <span className="square-flip" data-sideways={isSideways || undefined} style={{ "--delay": `${delay}ms` } as CSSProperties}>
          {face}
          <span className="square-face blank" aria-hidden="true">
            {corner}
          </span>
        </span>
      ) : (
        face
      )}
    </span>
  );
}
