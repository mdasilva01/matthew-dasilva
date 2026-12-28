import type { CSSProperties, ReactNode } from "react";

/**
 * A word in crossword squares. With `flip`, each letter rolls in over
 * its blank square, one after another (globals.css .square-flip).
 * `number` goes in the first square's corner.
 */
export function Squares({
  word,
  size = 48,
  number,
  flip = true,
  delay = 0,
  stagger = 70,
  label,
}: {
  word: string;
  size?: number;
  number?: number;
  flip?: boolean;
  delay?: number;
  stagger?: number;
  label?: string;
}) {
  return (
    <span className="squares grid-letters" style={{ "--size": `${size}px` } as CSSProperties} role="img" aria-label={label ?? word}>
      {[...word].map((letter, index) => (
        <Square key={index} letter={letter} number={index === 0 ? number : undefined} flip={flip} delay={delay + index * stagger} />
      ))}
    </span>
  );
}

export function Square({ letter, number, flip = true, delay = 0 }: { letter: string; number?: ReactNode; flip?: boolean; delay?: number }) {
  const face = (
    <span className="square-face" aria-hidden="true">
      {number !== undefined && <span className="square-number">{number}</span>}
      {letter}
    </span>
  );
  return (
    <span className="square">
      {flip ? (
        <span className="square-flip" style={{ "--delay": `${delay}ms` } as CSSProperties}>
          {face}
          <span className="square-face blank" aria-hidden="true">
            {number !== undefined && <span className="square-number">{number}</span>}
          </span>
        </span>
      ) : (
        face
      )}
    </span>
  );
}
