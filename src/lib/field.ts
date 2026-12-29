// The title page's black squares: a crossword that never ends, repeating every
// 30 squares, grown around the words. They're grown ahead of time and saved
// (scripts/make-patterns.mjs); each visit gets one of them (pattern.ts).
//
// A word's squares have to be white and the squares just before and after it
// black. Every other square starts at random and is then flipped many times
// over, keeping a flip if it makes the page more like a real crossword, and
// now and then (less and less often) if it doesn't: simulated annealing. "Like
// a real crossword" is the cost below.

import { SHAPES, blockCells, cellsOf, gridWords, wordsOn, type GridWord, type Shape } from "./content";
import { svgPicture } from "./svg";

/** The pattern repeats every this many squares. */
export const N = 30;
const SQUARES = N * N;
/** Share of black squares, as in Matthew's own 15 x 15s (36-38 of 225). */
const BLACK = 0.165;
const SWEEPS = 120;

const wrap = (n: number) => ((n % N) + N) % N;
const at = (row: number, col: number) => wrap(row) * N + wrap(col);

/** What one row or column costs: white runs under 3 or over 11, black runs over 3. */
function lineCost(black: Uint8Array, start: number, stride: number): number {
  let first = 0;
  while (first < N && black[start + first * stride] === black[start + ((first + N - 1) % N) * stride]) first++;
  if (first === N) return 20;
  let cost = 0;
  let run = 0;
  for (let i = 0; i < N; i++) {
    const here = black[start + ((first + i) % N) * stride];
    run++;
    if (i < N - 1 && black[start + ((first + i + 1) % N) * stride] === here) continue;
    if (here) cost += run > 3 ? (run - 3) * 1.5 : 0;
    else if (run < 3) cost += (3 - run) * 1.5 + 2;
    else if (run > 11) cost += (run - 11) * 0.5;
    run = 0;
  }
  return cost;
}

/** The background for these words, with the `white` squares kept white too: 1 where a square is black, row by row. Row 0, column 0 is the grid's top left. */
function makeField(words: GridWord[], grid: { rows: number; cols: number }, white: [number, number][], random: () => number = Math.random): Uint8Array {
  const black = new Uint8Array(SQUARES);
  const fixed = new Uint8Array(SQUARES);
  for (let i = 0; i < SQUARES; i++) black[i] = random() < BLACK ? 1 : 0;
  for (const [r, c] of blockCells(words)) [black[at(r, c)], fixed[at(r, c)]] = [1, 1];
  for (const [r, c] of [...words.flatMap(cellsOf), ...white]) [black[at(r, c)], fixed[at(r, c)]] = [0, 1];

  // Half a turn about the middle of the grid, the symmetry real grids have.
  const partner = (i: number) => at(grid.rows - 1 - Math.floor(i / N), grid.cols - 1 - (i % N));
  let count = black.reduce((sum, b) => sum + b, 0);
  const target = Math.round(SQUARES * BLACK);

  /** The cost of everything square i touches. */
  const near = (i: number) => {
    const [r, c] = [Math.floor(i / N), i % N];
    let cost = lineCost(black, r * N, 1) + lineCost(black, c, N);
    for (const [a, b] of [[r - 1, c - 1], [r - 1, c], [r, c - 1], [r, c]]) {
      if (black[at(a, b)] && black[at(a, b + 1)] && black[at(a + 1, b)] && black[at(a + 1, b + 1)]) cost += 3;
    }
    return cost + (black[i] !== black[partner(i)] ? 1 : 0);
  };
  const flip = (i: number) => {
    count += black[i] ? -1 : 1;
    black[i] ^= 1;
  };
  const offTarget = () => (count - target) ** 2 * 0.05;
  /** Flips square i, returning what that adds to the cost. */
  const tryFlip = (i: number) => {
    const before = near(i) + offTarget();
    flip(i);
    return near(i) + offTarget() - before;
  };

  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    const heat = 2.5 * (0.15 / 2.5) ** (sweep / (SWEEPS - 1));
    for (let n = 0; n < SQUARES; n++) {
      const i = Math.floor(random() * SQUARES);
      if (fixed[i]) continue;
      // Usually with its partner across the grid, so symmetry survives.
      const j = partner(i);
      const both = j !== i && !fixed[j] && black[i] === black[j] && random() < 0.8;
      const added = tryFlip(i) + (both ? tryFlip(j) : 0);
      if (added > 0 && random() >= Math.exp(-added / heat)) {
        flip(i);
        if (both) flip(j);
      }
    }
  }
  return black;
}

/**
 * The squares the other pages' titles roll onto (PageBoard; .page-content and
 * .page-word in globals.css): always white, so a word never lands on black.
 */
const TITLE_ROW: Record<Shape, number> = { wide: 1, narrow: 2 };
const LONGEST = Math.max(...gridWords.filter((word) => word.href).map((word) => word.answer.length));
const titleCells = (shape: Shape) => Array.from({ length: LONGEST }, (_, col): [number, number] => [TITLE_ROW[shape], col]);

export const growPattern = (shape: Shape) => makeField(wordsOn[shape], SHAPES[shape], titleCells(shape));

/** Does it go with the words where they are now? */
export function fitsWords(black: Uint8Array, shape: Shape): boolean {
  const words = wordsOn[shape];
  return [...words.flatMap(cellsOf), ...titleCells(shape)].every(([r, c]) => !black[at(r, c)]) && blockCells(words).every(([r, c]) => black[at(r, c)]);
}

/** A pattern as it's saved, four squares to a letter, and back. */
export const pack = (black: Uint8Array) => black.join("").replace(/.{4}/g, (four) => parseInt(four, 2).toString(16));
export const unpack = (saved: string) => Uint8Array.from([...saved].flatMap((letter) => [...parseInt(letter, 16).toString(2).padStart(4, "0")].map(Number)));

/**
 * The black squares as a repeating CSS background, one unit per square. Each
 * is a hair over a square, to cover the 2px lines on both its sides.
 */
export function fieldImage(black: Uint8Array): string {
  let path = "";
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!black[at(r, c)]) continue;
      const from = c;
      while (c + 1 < N && black[at(r, c + 1)]) c++;
      path += `M${from} ${r}h${(c + 1.04 - from).toFixed(2)}v1.04h${(from - c - 1.04).toFixed(2)}z`;
    }
  }
  return svgPicture(N, N, `<path fill="#1b1a1e" d="${path}"/>`);
}
