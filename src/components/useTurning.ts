import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { catchGhost, layGhost, turnGhost } from "./ghost";
import { pageNow } from "./page";
import { leavePlace, takePlace } from "./place";
import { fadePlayers, showPlayers } from "./players";
import { PAGE_TURN } from "./turn";

// How a page's squares turn up when it opens and over when it's left.
//
// It's fair: every square on the page draws its own delay, uniformly from the
// same range (SPREAD, turn.ts) and independently of the rest, and all of them
// count from the same moment (one Turn for the whole page). So no square is
// likelier than any other to go first, last or anywhere between, and every order
// of the squares is equally likely. And every page takes the same time, however
// many squares it has. Anything that turns has to use randomDelay and the page's
// Turn: a panel with its own start or range would break both.
//
// The one exception is the name on the title page when the site first opens: it
// waits until everything else has landed and then rolls in letter by letter.
// After that it turns with the rest.

/** waiting: not up yet. arriving, still: what they say. A page being left is only a copy (ghost.ts). */
export type Turn = "waiting" | "arriving" | "still";

/** How long one letter of the name, or of a word being found, takes to roll in, in ms (--roll-time). */
const ROLL = 360;
/** From one letter of the name, or of a word being found, to the next, in ms. */
export const LETTER = 65;

/** How long a word being found takes to turn over, in ms. */
export const wordTime = (letters: number) => letters * LETTER + ROLL;

/** The name's letters come up with one clean roll, like a found word's. */
export const NAME_ROLL = { "--roll": "180deg", "--turn-time": `${ROLL}ms` } as CSSProperties;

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
 * turn up (ghost.ts), once any players on it have faded out (players.ts).
 * With no page before it, it waits `wait` ms to turn up. `last` is the Turn of
 * the name, whose `letters` come after everything else.
 */
export function useTurning({ wait, letters = 0 }: { wait: number; letters?: number }) {
  const router = useRouter();
  const [turn, setTurn] = useState<Turn>("waiting");
  const [last, setLast] = useState<Turn>("waiting");
  const going = useRef(false);
  /** Waiting to go, while the players fade. */
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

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
      catchGhost();
    };
  }, []);

  useLayoutEffect(() => {
    if (turn === "arriving") turnGhost();
  }, [turn]);

  useEffect(() => {
    const start = layGhost() ? 0 : wait;
    const landed = start + PAGE_TURN;
    const at = (time: number, then: () => void) => setTimeout(then, time);
    const timers = [
      at(start, () => setTurn("arriving")),
      at(landed, () => {
        setTurn("still");
        setLast(letters ? "arriving" : "still");
      }),
      at(landed + letters * LETTER + ROLL + 20, () => setLast("still")),
    ];
    return () => timers.forEach(clearTimeout);
  }, [wait, letters]);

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

  const go = (href: string) => {
    if (going.current) return;
    going.current = true;
    const leave = () => router.push(href, { scroll: false });
    const time = fadePlayers();
    if (time) leaveTimer.current = setTimeout(leave, time);
    else leave();
  };
  return { turn, last, go };
}
