// The black squares around the title page's words: one of the crosswords saved
// in patterns.json, picked at random each time the site is loaded. Runs on the
// server only.

import type { Shape } from "./content";
import { fieldImage, fitsWords, unpack } from "./field";
import saved from "./patterns.json";

/** The background: `field` is its picture, `black` a 1 for each black square, else 0. */
export type Pattern = { field: string; black: string };
/** One for each shape of screen; the page shows the one that fits. */
export type Patterns = Record<Shape, Pattern>;

const ready = (shape: Shape): Pattern[] =>
  saved[shape].map((letters) => {
    const black = unpack(letters);
    if (!fitsWords(black, shape)) throw new Error("The saved crosswords don't fit the words any more. Run: npm run patterns");
    return { field: fieldImage(black), black: black.join("") };
  });
const patterns = { wide: ready("wide"), narrow: ready("narrow") };

const pick = (from: Pattern[]) => from[Math.floor(Math.random() * from.length)];

export const pickPatterns = (): Patterns => ({ wide: pick(patterns.wide), narrow: pick(patterns.narrow) });
