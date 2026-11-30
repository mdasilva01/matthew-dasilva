import type { CSSProperties, ReactNode } from "react";
import { Square } from "./Squares";
import { name, nameClues } from "@/lib/content";

// DASILVA runs down and MATTHEW across, crossing at their shared A (the
// second letter of each). In a 7 x 7 grid: DASILVA in column 1, MATTHEW in
// row 1. Numbered as a real crossword: 1 starts DASILVA, 2 starts MATTHEW.
// `corner` fills the empty corner under MATTHEW and beside DASILVA (the
// taped-in photo).
const SIZE = 56;
const STEP = SIZE - 2; // squares share their 2px borders

export function NameCrossword({ corner }: { corner?: ReactNode }) {
  const cells: { row: number; col: number; letter: string; number?: number; order: number }[] = [];
  [...name.last].forEach((letter, row) => cells.push({ row, col: 1, letter, number: row === 0 ? 1 : undefined, order: row * 2 }));
  [...name.first].forEach((letter, col) => {
    if (col === 1) return; // the shared A, already placed
    cells.push({ row: 1, col, letter, number: col === 0 ? 2 : undefined, order: 1 + col * 2 });
  });

  return (
    <figure className="name-crossword">
      <div className="name-grid grid-letters" style={{ "--size": `${SIZE}px`, width: STEP * 6 + SIZE, height: STEP * 6 + SIZE } as CSSProperties}>
        <div role="img" aria-label={`${name.first} ${name.last}`}>
          {cells.map((cell) => (
            <span key={`${cell.row}-${cell.col}`} style={{ position: "absolute", left: cell.col * STEP, top: cell.row * STEP }}>
              <Square letter={cell.letter} number={cell.number} delay={200 + cell.order * 55} />
            </span>
          ))}
        </div>
        {corner && (
          <div className="name-corner" style={{ left: 2 * STEP + 22, top: 2 * STEP + 22 }}>
            {corner}
          </div>
        )}
      </div>
      <figcaption className="name-clues">
        <p>
          <span className="label">1 Down</span> {nameClues.down}
        </p>
        <p>
          <span className="label">2 Across</span> {nameClues.across}
        </p>
      </figcaption>
    </figure>
  );
}
