import type { Patterns } from "@/lib/pattern";

/**
 * What the crossword remembers between pages, until the site is loaded again.
 * Only ever set in the browser, in effects.
 */
export const session: {
  /** The black squares on show, so every page has the crossword you came in on. */
  kept: Patterns | null;
  /** Words found (their places in gridWords), in the order they were found. */
  found: ReadonlySet<number>;
  /** The clue panel was on the last page, so it stays put. */
  panelUp: boolean;
} = { kept: null, found: new Set(), panelUp: false };

export const keepPatterns = (patterns: Patterns) => {
  session.kept = patterns;
};
export const keepFound = (found: ReadonlySet<number>) => {
  session.found = found;
};

