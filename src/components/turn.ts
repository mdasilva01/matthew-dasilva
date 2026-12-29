import type { Shape } from "@/lib/content";

// What everything that turns has in common (useTurning.ts says how it's fair).

/** How long one square takes to turn, up or over, in ms (--turn-time in globals.css). */
export const TURN = 500;
/** A page's squares start to turn at random times over this long, in ms, however many it has: so every page takes the same time. */
export const SPREAD = 816;
/** From when a page starts to turn until its last square has landed, with a moment to spare. */
export const PAGE_TURN = SPREAD + TURN + 20;

/** Which of the two layouts globals.css is showing. In the browser only. */
export const shapeNow = (): Shape => (window.matchMedia("(max-width: 1000px)").matches ? "narrow" : "wide");
/** Asked not to have things move. In the browser only. */
export const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** When a square starts to turn, in ms from when its page does. */
export const randomDelay = () => Math.random() * SPREAD;

/** The share of squares that spin twice. */
const TWICE = 0.2;
/** How far a square rolls, in degrees (globals.css): right over onto its back, or a whole spin more, in the
 * same time. Coming up it carries on the way it goes over, so a square of both pages is one tile turning (ghost.ts). */
export const randomRoll = (way: "up" | "over") => (way === "up" ? 1 : -1) * (Math.random() < TWICE ? 540 : 180);

/** The four ways a letter can go over as pages change: down, up, right and left, as the line it turns around (--x and --y, globals.css). Paper always goes down. */
const WAYS = [[1, 0], [-1, 0], [0, -1], [0, 1]];
export const randomWay = () => {
  const [x, y] = WAYS[Math.floor(Math.random() * WAYS.length)];
  return { "--x": String(x), "--y": String(y) };
};
export const setWay = (square: HTMLElement, way: Record<string, string>) => Object.entries(way).forEach(([axis, value]) => square.style.setProperty(axis, value));
