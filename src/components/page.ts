// The page on screen. Every page has its crossword twice, for wide and narrow
// screens (globals.css shows the one that fits), and a page being left is laid
// over the next (ghost.ts), so finding something means finding the one on show.
//
// Only ever used in the browser.

export const pageNow = () => document.querySelector<HTMLElement>(".title-page:not(.is-ghost)");
/** The first of these on the page that's on show. */
export const shownIn = (page: ParentNode, which: string) => [...page.querySelectorAll<HTMLElement>(which)].find((each) => each.offsetWidth);

/** The crossword behind everything, 180 squares across (globals.css). */
export const fieldOf = (page: ParentNode) => shownIn(page, ".title-field");
/** From one square to the next, in px. */
export const stepOf = (page: ParentNode) => (fieldOf(page)?.offsetWidth ?? 0) / 180;
