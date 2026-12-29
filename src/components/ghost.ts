import { fieldOf, pageNow, shownIn, stepOf } from "./page";
import { cutTiles } from "./tiles";
import { PAGE_TURN, isStill, randomDelay, randomRoll, randomWay, setWay } from "./turn";

// The page being left, while the next one comes in. As it's taken away, by a
// link or by the browser's Back or Forward, its squares are cut out and laid
// over the new page, where they turn over as the new page's turn up. A square
// that's in both is one tile, the old page on its front and the new one on its
// back: the two copies turn together, half a turn apart, and each only shows
// while it faces you.
//
// A page can be left while it's still turning up. Then what hadn't started
// never comes, what's on its way finishes and turns over again, and the page
// before that carries on turning over. So there can be a few of these at once.
//
// Only ever used in the browser.

/** A square on its way up as its page was left: how far it had got, in ms. */
type Rolling = { square: HTMLElement; time: number };
type Ghost = {
  node: HTMLElement;
  caught: number;
  isGoing: boolean;
  /** Squares still on their way up, and letters of words being found. */
  rolling: Rolling[];
  letters: Rolling[];
  /** By the new page's square: the one on the other side of it. */
  twins: Map<Element, HTMLElement>;
};
let ghosts: Ghost[] = [];

const LEAVING = ".tiles-copies > .tile.is-away, .xw-cell.is-leaving";
const COMING = ".tiles-copies > .tile, .xw-cell.is-arriving";

/** What turns: the tile itself, or the square in a cell. */
const turnerOf = (square: HTMLElement) => (square.matches(".tile") ? square : square.querySelector<HTMLElement>(":scope > .square")!);
const rollOf = (square: Element) => square.getAnimations().find((each) => each instanceof CSSAnimation && each.animationName === "tile-turn");

const delay = (square: HTMLElement, ms: string) => square.style.setProperty(square.matches(".tile") ? "animation-delay" : "--turn", ms);

/** The way a letter turns; paper has none of its own. */
const wayOf = ({ style }: HTMLElement) => (style.getPropertyValue("--x") ? { "--x": style.getPropertyValue("--x"), "--y": style.getPropertyValue("--y") } : undefined);

/** Makes a square one that turns over, `ms` from when it does. */
function turnOver(square: HTMLElement, ms: number) {
  delete square.dataset.backless;
  if (square.matches(".tile")) square.classList.add("is-away");
  else {
    square.classList.remove("is-arriving", "is-still");
    square.classList.add("is-leaving");
    square.style.removeProperty("--turn-time");
  }
  square.style.setProperty("--roll", `${randomRoll("over")}deg`);
  if (square.matches(".xw-cell.is-open")) setWay(square, randomWay());
  delay(square, `${ms}ms`);
}

/** Cuts the page into squares as it's taken away, ready to turn over. */
export function catchGhost() {
  // Left before its own squares had begun to turn: the page before it is still the one on show.
  if (isStill() || ghosts.some((ghost) => !ghost.isGoing)) return;
  const page = pageNow();
  if (!page || !stepOf(page)) return;
  const node = page.cloneNode(true) as HTMLElement;
  node.classList.add("is-ghost");
  node.style.minHeight = "";
  node.setAttribute("aria-hidden", "true");
  node.inert = true;
  const ghost: Ghost = { node, caught: performance.now(), isGoing: false, rolling: [], letters: [], twins: new Map() };

  /** A square that was coming up, and its copy, whose own animation will start over. */
  const carryOn = (square: HTMLElement, copy: HTMLElement) => {
    const roll = rollOf(turnerOf(square));
    const { delay: start = 0, endTime: end = 0 } = roll?.effect?.getComputedTiming() ?? {};
    const time = Number(roll?.currentTime ?? 0);
    if (!roll || time >= Number(end)) turnOver(copy, randomDelay());
    else if (time > start) ghost.rolling.push({ square: copy, time });
    else {
      copy.remove();
      // Its other side is a blank square again.
      for (const { twins } of ghosts) delete twins.get(square)?.dataset.backless;
    }
  };

  // Pair them all up before anything's taken out of the copy.
  const pairs = (which: string) => {
    const copies = node.querySelectorAll<HTMLElement>(which);
    return [...page.querySelectorAll<HTMLElement>(which)].map((each, i) => [each, copies[i]] as const);
  };
  const [panels, cells, letters] = [pairs(".tiles"), pairs(".title-layout .xw-cell"), pairs(".square-flip")];

  for (const [letter, copy] of letters) {
    const roll = letter.offsetWidth ? rollOf(letter) : undefined;
    if (!roll) continue;
    ghost.letters.push({ square: copy, time: Number(roll.currentTime ?? 0) });
    if (roll.playState === "running") copy.closest<HTMLElement>(".xw-cell")!.dataset.rolling = "";
  }
  for (const [cell, copy] of cells) {
    if (!cell.offsetWidth) continue;
    if (cell.matches(".is-arriving")) carryOn(cell, copy);
    else if (cell.matches(".is-still")) turnOver(copy, randomDelay());
  }
  for (const [panel, copy] of panels) {
    // The clues stay put.
    if (!panel.offsetWidth || panel.matches(".clue-panel")) {
      copy.remove();
      continue;
    }
    const tiles = panel.querySelectorAll<HTMLElement>(":scope > .tiles-copies > .tile");
    const copies = copy.querySelectorAll<HTMLElement>(":scope > .tiles-copies > .tile");
    const cut = panel.matches(".is-done") && cutTiles(panel, "over");
    copy.querySelectorAll(":scope > .tiles-real, :scope > .tiles-copy").forEach((each) => each.remove());
    if (cut) copy.append(cut);
    else tiles.forEach((tile, i) => carryOn(tile, copies[i]));
  }

  const other = fieldOf(page)!.closest(".is-wide, .only-wide") ? ".only-narrow, .is-narrow" : ".only-wide, .is-wide";
  node.querySelectorAll(`:is(${other}):not(.tile *), .title-field, .pen-curves, iframe, noscript, script`).forEach((each) => each.remove());
  node.querySelectorAll("[id]").forEach((each) => each.removeAttribute("id"));
  ghosts.push(ghost);
}

/** Lays it over the page that's just come, still flat. Is there one? */
export function layGhost(): boolean {
  const page = pageNow();
  // One that was never laid was left for somewhere without a crossword.
  ghosts = ghosts.filter(({ node, caught }) => node.isConnected || performance.now() - caught < 1000);
  const ghost = ghosts.find(({ isGoing }) => !isGoing);
  if (!ghost || !page) return false;
  if (!ghost.node.isConnected) {
    ghost.node.style.height = `${page.offsetHeight}px`;
    document.body.append(ghost.node);
    for (const { square, time } of ghost.letters) {
      const roll = rollOf(square);
      if (!roll) continue;
      roll.currentTime = time;
      const cell = square.closest<HTMLElement>("[data-rolling]");
      if (cell) roll.finished.then(() => delete cell.dataset.rolling, () => {});
    }
    for (const { square, time } of ghost.rolling) {
      const roll = rollOf(turnerOf(square));
      if (roll) roll.currentTime = time;
    }
  }
  return true;
}

/** Turns its squares over, as the new page's start to turn up. */
export function turnGhost() {
  const page = pageNow();
  const ghost = ghosts.find(({ isGoing }) => !isGoing);
  if (!page || !ghosts.length) return;
  const step = stepOf(page);
  const corners = new Map<Element, DOMRect>();
  /** Where a square is, however far it's turned. */
  const cornerOf = (square: HTMLElement) => {
    const from = square.matches(".tile") ? square.parentElement! : square;
    const rect = corners.get(from) ?? from.getBoundingClientRect();
    corners.set(from, rect);
    if (from === square) return [rect.left, rect.top];
    return [rect.left + Number(square.style.getPropertyValue("--c")) * step, rect.top + Number(square.style.getPropertyValue("--r")) * step];
  };
  const keyOf = ([left, top]: number[]) => `${Math.round(left / step)},${Math.round(top / step)}`;
  const seen = (of: HTMLElement, which: string) => [...of.querySelectorAll<HTMLElement>(which)].filter((square) => square.offsetWidth);

  // Read everything, then write.
  const coming = new Map(seen(page, COMING).map((square) => [keyOf(cornerOf(square)), square]));
  const panel = shownIn(page, ".clue-panel")?.getBoundingClientRect();
  const isCovering = (square: HTMLElement) => {
    const [left, top] = cornerOf(square);
    const isOverPanel = panel && left + 5 > panel.left && left + step - 5 < panel.right && top + 5 > panel.top && top + step - 5 < panel.bottom;
    return isOverPanel || coming.has(keyOf([left, top]));
  };
  const pairs = ghost ? seen(ghost.node, LEAVING).map((square) => ({ square, twin: coming.get(keyOf(cornerOf(square))), isBackless: isCovering(square) })) : [];
  const rolling = ghost ? ghost.rolling.map(({ square }) => ({ square, isBackless: isCovering(square) })) : [];
  // Pages further back, still turning over: there's something else behind them now.
  const further = ghosts.filter((each) => each !== ghost).flatMap(({ node }) => seen(node, `${LEAVING}, ${COMING}`).filter(isCovering));

  for (const square of further) square.dataset.backless = "";
  if (!ghost) return;
  for (const { square, twin, isBackless } of pairs) {
    if (twin) {
      delay(square, twin.style.animationDelay || twin.style.getPropertyValue("--turn"));
      // The same way round: from 0 to -180 as the twin goes from 180 to 0.
      square.style.setProperty("--roll", `-${twin.style.getPropertyValue("--roll")}`);
      // And around the same line: the letter's, if either side is one.
      const way = wayOf(twin) ?? wayOf(square);
      if (way) [square, twin].forEach((side) => setWay(side, way));
      twin.dataset.backless = "";
      ghost.twins.set(twin, square);
    }
    if (isBackless) square.dataset.backless = "";
  }
  const start = performance.now();
  for (const { square, isBackless } of rolling) {
    const over = () => {
      // Another copy, so that its animation is a new one.
      const next = square.cloneNode(true) as HTMLElement;
      next.querySelectorAll<HTMLElement>(".square-flip").forEach((letter) => (letter.style.animation = "none"));
      turnOver(next, Math.max(0, randomDelay() - (performance.now() - start)));
      if (isBackless) next.dataset.backless = "";
      square.replaceWith(next);
    };
    const roll = rollOf(turnerOf(square));
    if (roll) roll.finished.then(over, () => {});
    else over();
  }
  ghost.isGoing = true;
  ghost.node.classList.add("is-going");
  setTimeout(() => {
    ghost.node.remove();
    ghosts = ghosts.filter((each) => each !== ghost);
  }, PAGE_TURN);
}
