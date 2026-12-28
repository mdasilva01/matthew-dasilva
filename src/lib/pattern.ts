// A new title page each time it's loaded: one of the layouts found by
// scripts/layouts.mjs, with black squares grown around it (field.ts). Runs on
// the server only.

import { SHAPES, blockCells, gridWords, type GridWord, type Shape } from "./content";
import { fieldImage, makeField } from "./field";
import layouts from "./layouts.json";

export type Place = Pick<GridWord, "row" | "col" | "direction">;
/** Where each of content.ts's gridWords goes, in that order, and the background. */
export type Pattern = { places: Place[]; field: string; /** The same as makeField's: a 1 for each black square, else 0. */ black: string };
/** One for each shape of screen; the page shows the one that fits. */
export type Patterns = Record<Shape, Pattern>;

if (layouts.words.join() !== gridWords.map((w) => w.answer).join()) {
  throw new Error("The title page's words have changed: update WORDS in scripts/layouts.mjs and run `npm run layouts`.");
}

/** How far down the scores the pick reaches: near 0 always takes the best. */
const HEAT = 0.5;

/**
 * The squares the other pages' titles roll onto (PageBoard; .page-content and
 * .page-word in globals.css): always white, so a word never lands on black.
 */
const TITLE_ROW: Record<Shape, number> = { wide: 1, narrow: 2 };
const LONGEST = Math.max(...gridWords.filter((word) => word.href).map((word) => word.answer.length));
const titleCells = (shape: Shape) => Array.from({ length: LONGEST }, (_, col): [number, number] => [TITLE_ROW[shape], col]);

/** A layout's places, from the numbers in layouts.json. */
const placesOf = (layout: number[], shape: Shape): Place[] =>
  layout.slice(1).map((n) => ({
    row: Math.floor(n / 2 / SHAPES[shape].cols),
    col: Math.floor(n / 2) % SHAPES[shape].cols,
    direction: n % 2 ? "Down" : "Across",
  }));
const wordsAt = (places: Place[]): GridWord[] => gridWords.map((word, i) => ({ ...word, ...places[i] }));

/** The layouts whose words don't need a black square, before or after them, where a title goes. */
function clearOfTitles(shape: Shape): number[][] {
  const title = new Set(titleCells(shape).map(String));
  return layouts[shape].filter((layout) => !blockCells(wordsAt(placesOf(layout, shape))).some((cell) => title.has(String(cell))));
}

/** Layouts grouped by where the name is: [score, ...places]. */
function groupByName(list: number[][]): number[][][] {
  const byName = new Map<string, number[][]>();
  const [first, last] = ["MATTHEW", "DASILVA"].map((w) => layouts.words.indexOf(w) + 1);
  for (const layout of list) {
    const spot = `${layout[first]},${layout[last]}`;
    if (!byName.has(spot)) byName.set(spot, []);
    byName.get(spot)!.push(layout);
  }
  return [...byName.values()];
}
const nameSpots: Record<Shape, number[][][]> = { wide: groupByName(clearOfTitles("wide")), narrow: groupByName(clearOfTitles("narrow")) };

/** One of `items`, with better scores likelier: p is proportional to e^(score / HEAT). */
function pick<T>(items: T[], score: (item: T) => number): T {
  const weights = items.map((item) => Math.exp(score(item) / HEAT));
  let left = Math.random() * weights.reduce((a, b) => a + b, 0);
  return items.find((_, i) => (left -= weights[i]) < 0) ?? items[items.length - 1];
}

/** The name's place first, then the pages around it, so no one place takes over. */
function pickPlaces(shape: Shape): Place[] {
  const layout = pick(pick(nameSpots[shape], (group) => Math.max(...group.map((l) => l[0]))), (l) => l[0]);
  return placesOf(layout, shape);
}

function newPattern(shape: Shape): Pattern {
  const places = pickPlaces(shape);
  const black = makeField(wordsAt(places), SHAPES[shape], titleCells(shape));
  return { places, field: fieldImage(black), black: black.join("") };
}

export const newPatterns = (): Patterns => ({ wide: newPattern("wide"), narrow: newPattern("narrow") });
