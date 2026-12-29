import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { catchGhost, layGhost, pageNow, turnGhost } from "./ghost";
import { leavePlace, takePlace } from "./place";
import { fadePlayers, showPlayers } from "./players";
import { TURN, shapeNow } from "./turn";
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
// panel with its own start or range would break both. (Squares out of view draw
// their delays too, but aren't made: tiles.ts.)
//
// The one exception is the name on the title page when the site first opens: it
// waits until everything else has landed and then rolls in letter by letter.
// After that it turns with the rest.

/** waiting: not up yet. arriving, still: what they say. A page being left is only a copy (ghost.ts). */
export type Phase = "waiting" | "arriving" | "still";

/** The page's phase, and the range its squares' delays are drawn from, in ms. */
export type Turn = { phase: Phase; range: number };
/** For what stays put while the page turns. */
export const STILL: Turn = { phase: "still", range: 0 };
const WAITING: Turn = { phase: "waiting", range: 0 };

/** How long one letter of the name, or of a word being found, takes to roll in, in ms (--roll-time). */
const ROLL = 720;
/** On average a square starts this long after the one before it, in ms. Narrow screens cut the same sheet into
 * smaller squares (ten across, not eight), so theirs come that much faster and a sheet takes as long. */
export const PACE: Record<Shape, number> = { wide: 4, narrow: 4 * (8 / 10) ** 2 };

/** From one letter of the name, or of a word being found, to the next, in ms. */
export const LETTER = 65;

/** How many squares turn on a page, on wide and narrow screens. */
export type Count = Record<Shape, number>;
const rangeOf = (count: Count) => count[shapeNow()] * PACE[shapeNow()];

/** Each of `count` squares' draw, from 0 to 1: its delay as a share of the range. */
export const randomDraws = (count: number): number[] => Array.from({ length: count }, () => Math.random());

/** The name's letters, and a found word's, come up with one clean roll, from the blank back to the letter. */
export const WORD_ROLL = { "--roll": "-180deg", "--turn-time": `${ROLL}ms` } as CSSProperties;

declare global {
  interface Window {
    /** Hears of Back and Forward before Next does, and may stop it hearing. */
    onEarlyPop?: (event: PopStateEvent) => void;
  }
}

/** A click that opens the page here, not in a new tab or window. */
export const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/**
 * The page's Turn, and `go`, which opens the next page. However this one is
 * left, and whenever, its squares turn over on top of the next as that one's
 * turn up (ghost.ts), once any players on it have faded out (players.ts). `go`
 * waits `hold` ms if something else has to happen first.
 * `up` squares turn up `wait` ms after the page opens; `over` turn over. `last`
 * is the Turn of the name, whose `letters` come after everything else.
 */
export function useTurning({ wait, up, over, letters = 0 }: { wait: number; up: Count; over: Count; letters?: number }) {
  const router = useRouter();
  const [turn, setTurn] = useState<Turn>(WAITING);
  const [last, setLast] = useState<Turn>(WAITING);
  const going = useRef(false);
  /** Waiting to go, while the players fade. */
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** How many squares turn over when it's left. */
  const leaving = useRef(over);
  useEffect(() => {
    leaving.current = over;
  });

  // The page before is laid over this one before it's first seen, and this one
  // is copied for the next as it's taken away.
  useLayoutEffect(() => {
    // React runs effects twice while developing, straight after each other: that isn't leaving.
    let isUp = false;
    queueMicrotask(() => (isUp = true));
    takePlace(pageNow());
    layGhost();
    return () => {
      if (!isUp) return;
      leavePlace();
      catchGhost(rangeOf(leaving.current));
    };
  }, []);

  useLayoutEffect(() => {
    if (turn.phase === "arriving") turnGhost(turn.range);
  }, [turn]);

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
        setTurn(STILL);
        setLast(letters ? arriving : STILL);
      }),
      at(landed + letters * LETTER + ROLL + 20, () => setLast(STILL)),
    ];
    return () => timers.forEach(clearTimeout);
  }, [wait, up.wide, up.narrow, letters]);

  // Back and Forward wait for the players too: Next only hears of them once they've faded (layout.tsx).
  useEffect(() => {
    const here = window.location.pathname;
    let until = 0;
    let isReplay = false;
    const onPop = (event: PopStateEvent) => {
      if (isReplay) return;
      const isBack = window.location.pathname === here;
      if (!until && !isBack) {
        const time = fadePlayers();
        if (!time) return;
        until = performance.now() + time;
      }
      if (!until) return;
      event.stopImmediatePropagation();
      clearTimeout(leaveTimer.current);
      going.current = !isBack;
      if (isBack) {
        until = 0;
        showPlayers();
        return;
      }
      leaveTimer.current = setTimeout(() => {
        isReplay = true;
        window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
        isReplay = false;
      }, Math.max(0, until - performance.now()));
    };
    window.onEarlyPop = onPop;
    return () => {
      if (window.onEarlyPop === onPop) window.onEarlyPop = undefined;
    };
  }, []);

  const go = (href: string, hold = 0) => {
    if (going.current) return;
    going.current = true;
    const leave = () => router.push(href, { scroll: false });
    const time = Math.max(hold, fadePlayers());
    if (time) leaveTimer.current = setTimeout(leave, time);
    else leave();
  };
  return { turn, last, go };
}
