import type { Shape } from "@/lib/content";

// What everything that turns has in common (useTurning.ts says how it's fair).

/** How long one square takes to turn, up or over, in ms (--turn-time in globals.css). */
export const TURN = 1000;

/** Which of the two layouts globals.css is showing. In the browser only. */
export const shapeNow = (): Shape => (window.matchMedia("(max-width: 1000px)").matches ? "narrow" : "wide");
/** Asked not to have things move. In the browser only. */
export const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The share of squares that spin twice. */
const TWICE = 0.2;
/** How far each of `count` squares rolls, in degrees (globals.css): right over onto its back, or a whole spin more, in
 * the same time. Coming up it carries on the way it goes over, so a square of both pages is one tile turning (ghost.ts). */
export const randomRolls = (count: number, way: "up" | "over"): number[] => Array.from({ length: count }, () => (way === "up" ? 1 : -1) * (Math.random() < TWICE ? 540 : 180));
