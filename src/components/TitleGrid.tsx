"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { HOVER_GRAPHIC } from "./GraphAxes";
import { Square } from "./Squares";
import { GRID, cellsOf, gridNumbers, gridWords, name } from "@/lib/content";

// The title page as one crossword: the name and every page's answer,
// interlocking (content.ts gridWords). Pointing at a word, in the grid or in
// the clue list, inks it in and draws its graphic on the axes; clicking a
// page's word opens the page. Squares shared by two words keep the word you
// came in on, so you can run along PUZZLES through MUSIC's U.
//
// Laid out with the clues in a column on the left and the grid on the
// right; `photo` and `aside` (the tagline) share the grid's empty corner
// between RESUME/WRITING and TEACHING. On narrow screens: grid, corner,
// clues (globals.css .title-layout).

type Cell = { row: number; col: number; letter: string; number?: number; words: number[] };

export function TitleGrid({ photo, aside }: { photo: ReactNode; aside: ReactNode }) {
  const router = useRouter();
  const [active, setActive] = useState<number | null>(null);

  const cells = useMemo(() => {
    const numbers = gridNumbers();
    const map = new Map<string, Cell>();
    gridWords.forEach((word, index) => {
      cellsOf(word).forEach(([row, col], i) => {
        const key = `${row},${col}`;
        const cell = map.get(key) ?? { row, col, letter: word.answer[i], number: numbers.get(key), words: [] };
        cell.words.push(index);
        map.set(key, cell);
      });
    });
    return [...map.values()];
  }, []);

  const numbers = useMemo(() => gridNumbers(), []);
  const activeWord = active === null ? null : gridWords[active];
  const activeCells = useMemo(() => new Set(activeWord ? cellsOf(activeWord).map(([r, c]) => `${r},${c}`) : []), [activeWord]);

  // Tell the axes which graphic to draw (GraphAxes listens).
  useEffect(() => {
    document.dispatchEvent(new CustomEvent(HOVER_GRAPHIC, { detail: activeWord?.graphic ?? null }));
  }, [activeWord]);

  const enterCell = (cell: Cell) => {
    if (active !== null && cell.words.includes(active)) return;
    setActive(cell.words.find((i) => gridWords[i].href) ?? cell.words[0]);
  };

  const columns = (["Across", "Down"] as const).map((direction) => ({
    direction,
    words: gridWords
      .map((word, index) => ({ word, index, number: numbers.get(`${word.row},${word.col}`)! }))
      .filter(({ word }) => word.direction === direction)
      .sort((a, b) => a.number - b.number),
  }));

  return (
    <div className="title-layout">
      <div className="title-board">
        <div
          className={`xw grid-letters${activeWord?.href ? " is-link" : ""}`}
          style={{ "--rows": GRID.rows, "--cols": GRID.cols } as CSSProperties}
          role="img"
          aria-label={`${name.first} ${name.last}, in a crossword with the site's pages`}
        >
          {cells.map((cell) => {
            const key = `${cell.row},${cell.col}`;
            const isName = cell.words.some((i) => !gridWords[i].href);
            return (
              <span
                key={key}
                className={`xw-cell${isName ? " is-name" : ""}${activeCells.has(key) ? " is-active" : ""}`}
                style={{ "--r": cell.row, "--c": cell.col } as CSSProperties}
                onMouseEnter={() => enterCell(cell)}
                onMouseLeave={(event) => {
                  // Off the squares (onto blank paper, the corner, anywhere): let go.
                  // Square to square, the next square's enter decides.
                  const to = event.relatedTarget;
                  if (!(to instanceof Element && to.closest(".xw-cell"))) setActive(null);
                }}
                onClick={() => activeWord?.href && router.push(activeWord.href)}
              >
                <Square letter={cell.letter} number={cell.number} delay={200 + (cell.row + cell.col) * 40} />
              </span>
            );
          })}
        </div>
        <div className="xw-corner">
          <div className="xw-photo">{photo}</div>
          <div className="xw-aside">{aside}</div>
        </div>
      </div>

      <nav className="clue-index" aria-label="Pages">
        {columns.map(({ direction, words }) => (
          <div key={direction} className="clue-column">
            <h2 className="label clue-direction">{direction}</h2>
            <ol>
              {words.map(({ word, index, number }) => {
                const text = (
                  <>
                    <span className="clue-number">{number}</span> {word.clue} <span className="clue-count">({word.answer.length})</span>
                  </>
                );
                const handlers = {
                  onMouseEnter: () => setActive(index),
                  onMouseLeave: () => setActive(null),
                  onFocus: () => setActive(index),
                  onBlur: () => setActive(null),
                };
                const className = `clue-link${active === index ? " is-active" : ""}`;
                return (
                  <li key={word.answer}>
                    {word.href ? (
                      <Link href={word.href} className={className} {...handlers}>
                        {text}
                        <span className="visually-hidden"> ({word.answer.toLowerCase()} page)</span>
                      </Link>
                    ) : (
                      <span className={`${className} is-name`} {...handlers}>
                        {text}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </nav>
    </div>
  );
}
