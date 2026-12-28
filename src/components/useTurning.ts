import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { catchGhost, dropGhost, layGhost, turnGhost } from "./ghost";
import type { Shape } from "@/lib/content";

// How a page's squares turn up when it opens and over when it's left.
//
// It's fair: every square on the page draws its own delay, uniformly from the
// same range and independently of the rest, and all of them count from the same
// moment (one Turn for the whole page). So no square is likelier than any other
// to go first, last or anywhere between, and every order of the squares is
// equally likely. And it keeps one pace: a square always takes TURN, and the
// range is PACE for each square on the page, so a page of more squares takes
// longer. Anything that turns has to use randomDraws and the page's Turn: a
// panel with its own start or range would break both.
//
// The one exception is the name on the title page, which waits until everything
// else has landed and then rolls in letter by letter. It leaves with the rest.

/** waiting: not up yet. arriving, still, leaving: what they say. */
export type Phase = "waiting" | "arriving" | "still" | "leaving";

/** The page's phase, and the range its squares' delays are drawn from, in ms. */
export type Turn = { phase: Phase; range: number };
/** For what stays put while the page turns. */
export const STILL: Turn = { phase: "still", range: 0 };
const WAITING: Turn = { phase: "waiting", range: 0 };

/** How long one square takes to turn, up or over, in ms (--turn-time in globals.css). */
export const TURN = 1000;
/** How long one letter of the name, or of a word being found, takes to roll in, in ms (--roll-time). */
const ROLL = 720;
/** On average a square starts this long after the one before it, in ms. */
export const PACE = 4;

/** From one letter of the name, or of a word being found, to the next, in ms. */
export const LETTER = 65;

/** How many squares turn on a page, on wide and narrow screens. */
export type Count = Record<Shape, number>;
/** Which of the two layouts globals.css is showing. In the browser only. */
export const shapeNow = (): Shape => (window.matchMedia("(max-width: 1000px)").matches ? "narrow" : "wide");
const rangeOf = (count: Count) => count[shapeNow()] * PACE;

/** Each of `count` squares' draw, from 0 to 1: its delay as a share of the range. */
export const randomDraws = (count: number): number[] => Array.from({ length: count }, () => Math.random());

/** A roll of so many degrees, for tile-turn (globals.css). */
const roll = (degrees: number) => ({ "--roll": `${degrees}deg` }) as CSSProperties;

/** The name's letters, and a found word's, come up with one clean roll, from the blank back to the letter. */
export const WORD_ROLL = { ...roll(-180), "--turn-time": `${ROLL}ms` } as CSSProperties;

/** The share of squares that spin twice. */
const TWICE = 0.2;
/** How far each of `count` squares rolls (globals.css): right over onto its back, or a whole spin more, in the same time.
 * Coming up it carries on the way it goes over, so a square of both pages is one tile turning (ghost.ts). */
export const randomRolls = (count: number, way: "up" | "over"): CSSProperties[] => Array.from({ length: count }, () => roll((way === "up" ? 1 : -1) * (Math.random() < TWICE ? 540 : 180)));

/** A click that opens the page here, not in a new tab or window. */
export const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/**
 * The page's Turn, and `go`, which opens the next page: this one's squares turn
 * over on top of it as its own turn up (ghost.ts). It goes after `hold` ms if something has to happen first. `up` squares turn up `wait` ms after the page opens;
 * `over` turn over. `last` is the Turn of the name, whose `letters` come after
 * everything else.
 */
export function useTurning({ wait, up, over, letters = 0 }: { wait: number; up: Count; over: Count; letters?: number }) {
  const router = useRouter();
  const [turn, setTurn] = useState<Turn>(WAITING);
  const [last, setLast] = useState<Turn>(WAITING);
  const going = useRef(false);
  /** What to do once the page has landed, if it's being left before that. */
  const landing = useRef<(() => void) | "landed" | null>(null);
  /** The range to turn over in, once this page is being left. */
  const left = useRef<number | null>(null);

  // The page before is laid over this one before it's first seen, and this one
  // is copied for the next as it's taken away.
  useLayoutEffect(() => {
    layGhost();
    return () => {
      if (left.current !== null) catchGhost(left.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (turn.phase === "arriving") turnGhost();
  }, [turn.phase]);

  useEffect(() => {
    // With a page turning over at the same time, as long as the bigger one takes.
    const before = layGhost();
    const range = Math.max(rangeOf({ wide: up.wide, narrow: up.narrow }), before ?? 0);
    const arriving: Turn = { phase: "arriving", range };
    const start = before === null ? wait : 0;
    const landed = start + range + TURN + 20;
    const at = (time: number, then: () => void) => setTimeout(then, time);
    const timers = [
      at(start, () => setTurn(arriving)),
      at(landed, () => {
        dropGhost();
        // Asked to leave while its squares were still turning: now it can.
        if (typeof landing.current === "function") {
          landing.current();
          return;
        }
        landing.current = "landed";
        setTurn(STILL);
        setLast(letters ? arriving : STILL);
      }),
      at(landed + letters * LETTER + ROLL + 20, () => {
        if (!going.current) setLast(STILL);
      }),
    ];
    return () => timers.forEach(clearTimeout);
  }, [wait, up.wide, up.narrow, letters]);

  const go = (href: string, hold = 0) => {
    if (going.current) return;
    going.current = true;
    router.prefetch(href);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    const range = rangeOf(over);
    const leave = () => {
      left.current = range;
      setTurn({ phase: "leaving", range });
      // A name that's still on its way in is left as it is (ghost.ts).
      setLast((before) => (before.phase === "still" ? { phase: "leaving", range } : before));
      // Its squares lie flat until the next page is there (globals.css, .is-away).
      router.push(href);
    };
    const start = () => {
      if (hold) setTimeout(leave, hold);
      else leave();
    };
    if (landing.current === "landed") start();
    else landing.current = start;
  };
  return { turn, last, go };
}
