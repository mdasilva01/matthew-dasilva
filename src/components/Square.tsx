import type { CSSProperties, ReactNode } from "react";

/**
 * A letter in a crossword square. With `flip`, it rolls in over its blank
 * square, `delay` ms from when its word is found (globals.css .square-flip).
 */
export function Square({ letter, number, flip = false, delay = 0 }: { letter: string; number?: ReactNode; flip?: boolean; delay?: number }) {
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
        <span className="square-flip" style={{ "--delay": `${delay}ms` } as CSSProperties}>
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
