// Where you are on the crossword, kept from one page to the next: a link never
// moves you, nor do Back and Forward, and the new page's squares turn up wherever you're looking.
//
// Only ever used in the browser.

let left: number | null = null;

/** How tall the page is by itself, without the room added below it. */
function ownHeight(page: HTMLElement) {
  const board = [...page.querySelectorAll<HTMLElement>(".page-board, .title-layout")].find((each) => each.offsetWidth);
  if (!board) return page.offsetHeight;
  const end = board.offsetTop + board.offsetHeight + parseFloat(getComputedStyle(page).paddingBottom);
  return Math.max(end, window.innerHeight);
}

/** Notes how far down you are as a page is taken away. */
export const leavePlace = () => {
  left = window.scrollY;
};

/**
 * Puts you back there on the page that's just come. If it's too short to reach
 * that far, the crossword carries on below it, until you've scrolled up to
 * where the page itself fills the window: then that's gone, and you can't go
 * back down into it.
 */
export function takePlace(page: HTMLElement | null) {
  // Or the browser would put you back where you were on that page before, but not on a reload.
  history.scrollRestoration = "manual";
  window.addEventListener("pagehide", () => (history.scrollRestoration = "auto"), { once: true });
  const top = left;
  left = null;
  if (!page || top === null) return;
  const fits = () => window.scrollY + window.innerHeight <= ownHeight(page) + 1;
  if (top + window.innerHeight > ownHeight(page) + 1) {
    page.style.minHeight = `${top + window.innerHeight}px`;
    const onScroll = () => {
      if (page.isConnected && !fits()) return;
      page.style.minHeight = "";
      window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  window.scrollTo({ top, behavior: "instant" });
}
