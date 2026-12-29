"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CluePanel, PANEL } from "./CluePanel";
import { Square } from "./Squares";
import { TileFlip } from "./TileFlip";
import { keepFound, keepPatterns, placed, session } from "./session";
import { useStretch } from "./useStretch";
import { usePatterns } from "./PatternsProvider";
import { randomRolls } from "./turn";
import { LETTER, STILL, WORD_ROLL, randomDraws, useTurning, type Turn } from "./useTurning";
import { SHAPES, cellsOf, gridNumbers, gridWords, name, type GridWord, type Shape } from "@/lib/content";
import type { Pattern } from "@/lib/pattern";

// The title page as one crossword: the name and every page's answer,
// interlocking, in a new layout each time the site is loaded (`pattern`,
// lib/pattern.ts). Pointing at a word, in the grid or in
// the clue list, inks it in; clicking a
// page's word opens the page. Squares shared by two words keep the word you
// came in on, so you can run along PUZZLES through MUSIC's U.
//
// The page behind it is one endless crossword (lib/field.ts), grown
// around these words. The words' squares wait, white and empty. The photo, the
// card and the clues turn up block by block on load, then the name rolls in.
// Pointing at a clue turns over its word, which stays turned over; on a touch
// screen the first tap on a clue does that and the second opens the page.
// Coming back later, every word is filled in and all of it turns up together.
//
// Everything is a fixed number of squares, whatever the screen: the photo 4 x 4,
// the card 6 x 4, the clues 6 x 9. Wide screens have the clues on the left and
// the photo and card in the grid's top right corner, which the layouts leave
// free. Narrow ones have a narrower grid, so its squares can be bigger, then the
// photo and card, then the clues. Both are on the page and globals.css shows
// the one that fits.

const PHOTO = 4 * 4;
const CARD = 6 * 4;
const squaresIn = (words: GridWord[]) => new Set(words.flatMap(cellsOf).map(String)).size;

/** The name's squares: two words crossing once. */
const NAME = name.first.length + name.last.length - 1;

type Cell = { row: number; col: number; letter: string; number?: number; words: number[] };

export function TitleGrid({ photo, aside }: { photo: ReactNode; aside: ReactNode }) {
  const shown = usePatterns();
  // Back from another page: the words found turn up again too,
  // over clues that never left.
  const [returning] = useState(() => session.kept !== null);
  const [panelUp] = useState(() => session.panelUp);
  // On the first visit the name comes last, by itself; coming back, it turns up with the other words.
  const count = (words: number, panel: boolean) => PHOTO + CARD + words + (panel ? PANEL : 0);
  const [wideWords, narrowWords] = [shown.wide, shown.narrow].map((pattern) => squaresIn(placed(pattern)));
  const { turn, last, go } = useTurning({
    wait: returning ? 60 : 500,
    up: { wide: count(returning ? wideWords : 0, !panelUp), narrow: count(returning ? narrowWords : 0, !panelUp) },
    letters: returning ? 0 : NAME,
    over: { wide: count(wideWords, false), narrow: count(narrowWords, false) },
  });
  const [active, setActive] = useState<number | null>(null);
  // Coming back, every word is there, found or not.
  const [open, setOpen] = useState<ReadonlySet<number>>(() => (returning ? new Set(gridWords.keys()) : session.found));
  const [openAtFirst] = useState(open);
  const page = useRef<HTMLDivElement>(null);
  useStretch(page);

  useEffect(() => {
    keepPatterns(shown);
    session.panelUp = true;
  }, [shown]);

  useEffect(() => {
    keepFound(open);
  }, [open]);

  /** Points at a clue: lights up its word, turning it over if it isn't yet. */
  const show = (index: number) => {
    setActive(index);
    setOpen((before) => (before.has(index) ? before : new Set([...before, index])));
  };

  const shared = { returning, panelUp, turn, last, go, active, setActive, open, openAtFirst, show, photo, aside };
  return (
    <div ref={page}>
      <Board shape="wide" pattern={shown.wide} {...shared} />
      <Board shape="narrow" pattern={shown.narrow} {...shared} />
    </div>
  );
}

function Board({
  shape,
  pattern,
  returning,
  panelUp,
  turn,
  last,
  go,
  active,
  setActive,
  open,
  openAtFirst,
  show,
  photo,
  aside,
}: {
  shape: Shape;
  pattern: Pattern;
  returning: boolean;
  panelUp: boolean;
  turn: Turn;
  last: Turn;
  go: (href: string) => void;
  active: number | null;
  setActive: (index: number | null) => void;
  open: ReadonlySet<number>;
  openAtFirst: ReadonlySet<number>;
  show: (index: number) => void;
  photo: ReactNode;
  aside: ReactNode;
}) {
  const words = useMemo(() => placed(pattern), [pattern]);
  const cells = useMemo(() => {
    const numbers = gridNumbers(words);
    const map = new Map<string, Cell>();
    words.forEach((word, index) => {
      cellsOf(word).forEach(([row, col], i) => {
        const key = `${row},${col}`;
        const cell = map.get(key) ?? { row, col, letter: word.answer[i], number: numbers.get(key), words: [] };
        cell.words.push(index);
        map.set(key, cell);
      });
    });
    return [...map.values()];
  }, [words]);

  // Each square's own delay, like the panels' (useTurning.ts).
  const [up] = useState(() => randomDraws(cells.length));
  // How each rolls with the page. The name and a word being found have a clean roll of their own.
  const [upRolls] = useState(() => randomRolls(cells.length, "up"));
  // The name's squares in the order they're read, first name then last.
  const nameOrder = useMemo(() => [...new Set([name.first, name.last].flatMap((part) => cellsOf(words.find((word) => word.answer === part)!)).map(String))], [words]);

  const activeWord = active === null ? null : words[active];
  const activeCells = useMemo(() => new Set(activeWord ? cellsOf(activeWord).map(([r, c]) => `${r},${c}`) : []), [activeWord]);

  /** When a square turns over: its place in the first word found through it. */
  const delayOf = (cell: Cell) => {
    const first = [...open].find((index) => cell.words.includes(index));
    if (first === undefined) return 0;
    return cellsOf(words[first]).findIndex(([r, c]) => r === cell.row && c === cell.col) * LETTER;
  };

  const enterCell = (cell: Cell) => {
    if (active !== null && cell.words.includes(active)) return;
    // The name isn't a clue, and a word not found yet gives nothing away.
    setActive(cell.words.find((i) => words[i].href && open.has(i)) ?? null);
  };

  return (
    <div className={`title-layout is-${shape}`}>
      <div className="title-board">
        <div className="title-field" style={{ "--field": pattern.field } as CSSProperties} aria-hidden="true" />
        <div
          className={`xw grid-letters${activeWord?.href ? " is-link" : ""}`}
          style={{ "--rows": SHAPES[shape].rows, "--cols": SHAPES[shape].cols } as CSSProperties}
          role="img"
          aria-label={`${name.first} ${name.last}, in a crossword with the site's pages`}
        >
          {cells.map((cell, i) => {
            const key = `${cell.row},${cell.col}`;
            // The name isn't a clue: it's always there to be read.
            const isOpen = cell.words.some((index) => open.has(index) || !words[index].href);
            // On a first visit the other words are blank, so they stay put.
            const letter = returning ? -1 : nameOrder.indexOf(key);
            const { phase, range } = letter >= 0 ? last : returning ? turn : STILL;
            const delay = phase !== "arriving" ? undefined : letter < 0 ? up[i] * range : letter * LETTER;
            const roll = phase === "arriving" && letter < 0 ? ({ "--roll": `${upRolls[i]}deg` } as CSSProperties) : phase === "arriving" || isOpen ? WORD_ROLL : undefined;
            return (
              <span
                key={key}
                className={`xw-cell is-${phase}${isOpen ? " is-open" : ""}${activeCells.has(key) ? " is-active" : ""}`}
                style={{ "--r": cell.row, "--c": cell.col, "--turn": delay === undefined ? undefined : `${delay}ms`, ...roll } as CSSProperties}
                onMouseEnter={() => enterCell(cell)}
                onMouseLeave={(event) => {
                  // Off the squares (onto blank paper, the corner, anywhere): let go.
                  // Square to square, the next square's enter decides.
                  const to = event.relatedTarget;
                  if (!(to instanceof Element && to.closest(".xw-cell"))) setActive(null);
                }}
                onClick={() => {
                  if (activeWord?.href) go(activeWord.href);
                }}
              >
                <Square letter={cell.letter} number={cell.number} delay={delayOf(cell)} flip={!cell.words.some((i) => openAtFirst.has(i) || !words[i].href)} />
              </span>
            );
          })}
        </div>
        <div className="xw-corner">
          <TileFlip rows={4} cols={4} turn={turn} className="xw-photo">
            {photo}
          </TileFlip>
          <TileFlip rows={4} cols={6} turn={turn} className="xw-card">
            {aside}
          </TileFlip>
        </div>
      </div>

      <CluePanel words={words} turn={panelUp ? STILL : turn} active={active} onGo={go} onPoint={show} onLeave={() => setActive(null)} isReady={(index) => open.has(index)} />
    </div>
  );
}
