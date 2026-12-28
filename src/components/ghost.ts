import { shapeNow } from "./useTurning";

// The page being left, while the next one comes in. Its squares are copied as
// it goes and laid over the new page, where they turn over as the new page's
// turn up. A square that's in both is one tile, the old page on its front and
// the new one on its back: the two copies turn together, half a turn apart, and
// each only shows while it faces you.
//
// Only ever used in the browser.

/** A letter that was on its way in: how far it had got, and when it had set off, in ms. */
type Rolling = { square: HTMLElement; time: number; start: number };
/** `on`: letters of a word being found, which carry on. `back`: of the name, which go back the way they came. */
type Ghost = { node: HTMLElement; step: number; range: number; on: Rolling[]; back: Rolling[] };
let ghost: Ghost | null = null;

/** What rolls in by itself: the name's squares, and the letters of a word being found. */
const WORD_LETTERS = ".xw-cell > .square, .square-flip";
const LEAVING = ".tiles-copies > .tile, .xw-cell.is-leaving";
const COMING = ".tiles-copies > .tile, .xw-cell.is-arriving";
const pageNow = () => document.querySelector<HTMLElement>(".title-page:not(.is-ghost)");
const fieldOf = (page: HTMLElement) => [...page.querySelectorAll<HTMLElement>(".title-field")].find((field) => field.offsetWidth);
/** From one square to the next, in px: the field is 180 squares across (globals.css). */
const stepOf = (page: HTMLElement) => (fieldOf(page)?.offsetWidth ?? 0) / 180;

const rollOf = (letter: Element) => letter.getAnimations().find((each) => each instanceof CSSAnimation && each.animationName === "tile-turn");

export const dropGhost = () => {
  ghost?.node.remove();
  ghost = null;
};

/** Copies the page as it's taken away, its squares ready to turn over. */
export function catchGhost(range: number) {
  dropGhost();
  const page = pageNow();
  const step = page && stepOf(page);
  if (!page || !step) return;
  const node = page.cloneNode(true) as HTMLElement;
  node.classList.add("is-ghost");
  node.setAttribute("aria-hidden", "true");
  node.inert = true;

  // A copy's animations start over, so note where the originals' were.
  const [on, back]: [Rolling[], Rolling[]] = [[], []];
  const copies = node.querySelectorAll<HTMLElement>(WORD_LETTERS);
  page.querySelectorAll<HTMLElement>(WORD_LETTERS).forEach((letter, i) => {
    const roll = letter.offsetWidth ? rollOf(letter) : undefined;
    if (!roll) return;
    const { delay: start = 0, endTime: end = 0 } = roll.effect!.getComputedTiming();
    const rolling = { square: copies[i], time: Number(roll.currentTime ?? 0), start };
    if (letter.matches(".square-flip")) {
      on.push(rolling);
      if (rolling.time < Number(end)) copies[i].closest<HTMLElement>(".xw-cell")!.dataset.rolling = "";
      return;
    }
    const cell = copies[i].closest<HTMLElement>(".xw-cell.is-arriving");
    if (!cell) return;
    // The name's: still blank, all the way in, or between the two.
    if (rolling.time <= start) cell.style.display = "none";
    else if (rolling.time < Number(end)) back.push(rolling);
    else {
      cell.classList.replace("is-arriving", "is-leaving");
      cell.style.removeProperty("--turn-time");
      cell.style.setProperty("--turn", `${Math.random() * range}ms`);
    }
  });

  const other = shapeNow() === "wide" ? ".only-narrow, .is-narrow" : ".only-wide, .is-wide";
  node.querySelectorAll(`${other}, .title-field, .page-blur, .pen-curves, iframe, noscript, script`).forEach((each) => each.remove());
  node.querySelectorAll("[id]").forEach((each) => each.removeAttribute("id"));
  node.querySelectorAll("img").forEach((image) => {
    image.loading = "eager";
    image.decoding = "sync";
  });
  // Where it was on screen, to the nearest square: the next page starts at its top.
  node.style.top = `${Math.round(page.getBoundingClientRect().top / step) * step}px`;
  ghost = { node, step, range, on, back };
}

/** Lays it over the page that's just come, still flat. Returns how long its squares' delays range, or null if there's none. */
export function layGhost(): number | null {
  const page = pageNow();
  if (!ghost || !page) return null;
  if (!ghost.node.isConnected) {
    window.scrollTo({ top: 0, behavior: "instant" });
    ghost.node.style.height = `${page.offsetHeight - parseFloat(ghost.node.style.top)}px`;
    document.body.append(ghost.node);
    for (const { square, time } of [...ghost.on, ...ghost.back]) {
      const roll = rollOf(square);
      if (roll) roll.currentTime = time;
    }
    for (const { square } of ghost.back) rollOf(square)?.pause();
    for (const { square } of ghost.on) {
      const cell = square.closest<HTMLElement>("[data-rolling]");
      if (cell) rollOf(square)?.finished.then(() => delete cell.dataset.rolling, () => {});
    }
  }
  return ghost.range;
}

/** Turns its squares over, as the new page's start to turn up. */
export function turnGhost() {
  const page = pageNow();
  if (!ghost || !page) return;
  const { node, step, back } = ghost;
  // On narrow screens the title page's squares are smaller than the others'.
  const isAligned = Math.abs(stepOf(page) - step) < 0.1;
  const seen = (of: HTMLElement, which: string) => [...of.querySelectorAll<HTMLElement>(which)].filter((square) => square.offsetWidth);
  const key = ({ left, top }: DOMRect) => `${Math.round(left / step)},${Math.round(top / step)}`;

  // Read everything, then write.
  const coming = new Map(isAligned ? seen(page, COMING).map((square) => [key(square.getBoundingClientRect()), square]) : []);
  const panel = [...page.querySelectorAll<HTMLElement>(".clue-panel")].find((each) => each.offsetWidth)?.getBoundingClientRect();
  const pairs = seen(node, LEAVING).map((square) => {
    const at = square.getBoundingClientRect();
    const isOverPanel = panel && at.left + 5 > panel.left && at.right - 5 < panel.right && at.top + 5 > panel.top && at.bottom - 5 < panel.bottom;
    return { square, twin: coming.get(key(at)), isBackless: !isAligned || isOverPanel };
  });
  for (const { square, twin, isBackless } of pairs) {
    if (twin) {
      const delay = twin.style.animationDelay || twin.style.getPropertyValue("--turn");
      square.style.setProperty(square.matches(".tile") ? "animation-delay" : "--turn", delay);
      // The same way round: from 0 to -180 as the twin goes from 180 to 0.
      square.style.setProperty("--roll", `-${twin.style.getPropertyValue("--roll")}`);
      twin.dataset.backless = "";
    }
    if (twin || isBackless) square.dataset.backless = "";
  }
  for (const { square, time, start } of back) {
    const roll = rollOf(square);
    if (!roll) continue;
    roll.playbackRate = -1;
    roll.play();
    // Blank again, like the square under it.
    setTimeout(() => (square.style.display = "none"), time - start);
  }
  node.classList.add("is-going");
}
