import { session } from "./session";
import { randomRolls, shapeNow } from "./turn";
import { N } from "@/lib/field";

// A panel cut into the crossword's squares, each a copy of the panel with only
// that square of it showing, which turn up or over (globals.css, .tile). Made
// straight on the page, not by React, just before they turn: hundreds of copies
// take too long otherwise. And only where they can be seen, or nearly.
//
// Only ever used in the browser.

/** Rows made beyond the top and bottom of the window, in case it's scrolled meanwhile. */
const BEYOND = 4;

export const fieldOf = (page: ParentNode) => [...page.querySelectorAll<HTMLElement>(".title-field")].find((field) => field.offsetWidth);
/** From one square to the next, in px: the field is 180 squares across (globals.css). */
export const stepOf = (page: ParentNode) => (fieldOf(page)?.offsetWidth ?? 0) / 180;

const div = (className: string) => Object.assign(document.createElement("div"), { className });

/**
 * Something with too many pieces to copy into every square (a puzzle's grid,
 * its clues): each square gets only the ones it shows. It's marked
 * data-pieces="placed" if they stay where they are without the others, or
 * "flow" if they come one after another down the page.
 */
type Pieces = { inFlow: boolean; top: number; list: { node: Node; rect: DOMRect }[] };

/** What's on the panel, to be copied: its lighter version if it has one, without anyone's players. */
function contentOf(panel: HTMLElement) {
  const content = document.createElement("div");
  const from = panel.querySelector(":scope > .tiles-copy") ?? panel.querySelector(":scope > .tiles-real")!;
  content.append(...[...from.childNodes].map((node) => node.cloneNode(true)));
  // The parts marked data-live as they are now, if the lighter version is of how they began.
  if (from.matches(".tiles-copy")) {
    const real = panel.querySelector(":scope > .tiles-real")!;
    real.querySelectorAll<HTMLElement>("[data-live]").forEach((each) => {
      const live = each.cloneNode(true) as HTMLElement;
      // Only what a menu shows, not all it holds.
      const menus = live.querySelectorAll("select");
      each.querySelectorAll("select").forEach((menu, i) => menus[i].replaceChildren(...[...menu.selectedOptions].map((option) => option.cloneNode(true))));
      content.querySelector(`[data-live="${each.dataset.live}"]`)?.replaceWith(live);
    });
  }
  // A drawing of hundreds of marks in one path, marked data-subpaths: each square gets only the marks near it.
  const drawn = [...panel.querySelectorAll<SVGPathElement>(":scope > .tiles-real [data-subpaths]")];
  const isDrawn = content.querySelectorAll("[data-subpaths]").length === drawn.length;
  const drawings = (isDrawn ? drawn : []).map((path) => {
    const { a: scale, e, f } = path.getScreenCTM()!;
    return path.getAttribute("d")!.split(/(?=M)/).map((mark) => {
      // Where it starts, and where its line ends if it has one.
      const ends = [...mark.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x) * scale + e, Number(y) * scale + f]);
      const [xs, ys] = [ends.map(([x]) => x), ends.map(([, y]) => y)];
      const room = 8 * scale;
      return { mark, left: Math.min(...xs) - room, right: Math.max(...xs) + room, top: Math.min(...ys) - room, bottom: Math.max(...ys) + room };
    });
  });
  if (isDrawn) content.querySelectorAll("[data-subpaths]").forEach((path) => path.removeAttribute("d"));
  // Scrolled as far as it is.
  const scrollers = content.querySelectorAll<HTMLElement>("[data-scrolls]");
  from.querySelectorAll("[data-scrolls]").forEach((each, i) => {
    const first = scrollers[i].firstElementChild as HTMLElement | null;
    if (first && each.scrollTop) first.style.marginTop = `${-each.scrollTop}px`;
  });
  const holders = content.querySelectorAll<HTMLElement>("[data-pieces]");
  const pieces = [...from.querySelectorAll<HTMLElement>("[data-pieces]")].map((holder, i): Pieces => {
    const inFlow = holder.dataset.pieces === "flow";
    const { top, height } = holder.getBoundingClientRect();
    const nodes = [...holders[i].children];
    if (inFlow) Object.assign(holders[i].style, { boxSizing: "border-box", height: `${height}px` });
    return { inFlow, top, list: [...holder.children].map((each, k) => ({ node: nodes[k], rect: each.getBoundingClientRect() })) };
  });
  holders.forEach((holder) => holder.replaceChildren());
  content.querySelectorAll("iframe, noscript, script").forEach((each) => each.remove());
  content.querySelectorAll("[id]").forEach((each) => each.removeAttribute("id"));
  content.querySelectorAll("img").forEach((image) => {
    image.loading = "eager";
    image.decoding = "sync";
  });

  /** A copy for the square whose corner is there. */
  return (left: number, top: number, step: number) => {
    const copy = content.cloneNode(true) as HTMLElement;
    copy.querySelectorAll<HTMLElement>("[data-pieces]").forEach((holder, i) => {
      const { inFlow, top: start, list } = pieces[i];
      const shown = list.filter(({ rect }) => rect.right > left - 2 && rect.left < left + step + 2 && rect.bottom > top - 2 && rect.top < top + step + 2);
      holder.append(...shown.map(({ node }) => node.cloneNode(true)));
      if (inFlow && shown.length) holder.style.paddingTop = `${shown[0].rect.top - start}px`;
    });
    copy.querySelectorAll("[data-subpaths]").forEach((path, i) => {
      const near = drawings[i]?.filter((mark) => mark.right > left && mark.left < left + step && mark.bottom > top && mark.top < top + step);
      if (near) path.setAttribute("d", near.map(({ mark }) => mark).join(""));
    });
    return [...copy.childNodes];
  };
}

/** `panel` (TileFlip) as squares, each with its own delay from `range` ms and its own roll. Null if it isn't on show. */
export function cutTiles(panel: HTMLElement, way: "up" | "over", range: number): HTMLElement | null {
  const field = [...document.querySelectorAll<HTMLElement>(".title-page:not(.is-ghost) .title-field")].find((each) => each.offsetWidth);
  if (!field || !panel.offsetWidth) return null;
  const [rows, cols] = panel.dataset[shapeNow()]!.split(",").map(Number);
  // The field starts on a whole repeat of the pattern (globals.css).
  const from = field.getBoundingClientRect();
  const { left, top } = panel.getBoundingClientRect();
  const step = from.width / 180;
  const [fieldRow, fieldCol] = [Math.round((top - from.top) / step), Math.round((left - from.left) / step)];
  const black = session.kept?.[shapeNow()].black;
  const contentAt = contentOf(panel);
  const rolls = randomRolls(rows * cols, way);

  const tiles = div("tiles-copies");
  tiles.style.setProperty("--tile-rows", String(rows));
  tiles.setAttribute("aria-hidden", "true");
  tiles.inert = true;
  for (let r = 0; r < rows; r++) {
    const y = top + r * step;
    if (y + step * (1 + BEYOND) < 0 || y > window.innerHeight + step * BEYOND) continue;
    for (let c = 0; c < cols; c++) {
      const tile = div(way === "over" ? "tile is-away" : "tile");
      tile.style.cssText = `--c:${c};--r:${r};--roll:${rolls[r * cols + c]}deg;animation-delay:${Math.random() * range}ms`;
      // Its back matches the crossword under it, so it starts, or ends, as just another square there.
      if (black?.[((fieldRow + r) % N) * N + ((fieldCol + c) % N)] === "1") tile.dataset.black = "";
      const slice = div("tile-slice");
      slice.style.cssText = `--of-cols:${cols};--of-rows:${rows}`;
      slice.append(...contentAt(left + c * step, y, step));
      const front = div("tile-front");
      front.append(slice);
      tile.append(front);
      tiles.append(tile);
    }
  }
  return tiles;
}
