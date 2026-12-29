// The black squares around the title page's words, new each time the site is
// loaded (field.ts). Runs on the server only.

import { SHAPES, gridWords, wordsOn, type Shape } from "./content";
import { fieldImage, makeField } from "./field";

/** The background: `field` is its picture, `black` a 1 for each black square, else 0. */
export type Pattern = { field: string; black: string };
/** One for each shape of screen; the page shows the one that fits. */
export type Patterns = Record<Shape, Pattern>;

/**
 * The squares the other pages' titles roll onto (PageBoard; .page-content and
 * .page-word in globals.css): always white, so a word never lands on black.
 */
const TITLE_ROW: Record<Shape, number> = { wide: 1, narrow: 2 };
const LONGEST = Math.max(...gridWords.filter((word) => word.href).map((word) => word.answer.length));

function newPattern(shape: Shape): Pattern {
  const titleCells = Array.from({ length: LONGEST }, (_, col): [number, number] => [TITLE_ROW[shape], col]);
  const black = makeField(wordsOn[shape], SHAPES[shape], titleCells);
  return { field: fieldImage(black), black: black.join("") };
}

export const newPatterns = (): Patterns => ({ wide: newPattern("wide"), narrow: newPattern("narrow") });
