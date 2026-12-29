"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cutTiles } from "./tiles";
import { isStill } from "./turn";
import type { Turn } from "./useTurning";

/**
 * A panel on the crossword that turns up one square at a time, in a new random
 * order each time, and turns over again when the page is left (ghost.ts).
 * While it plays, every square is a copy of the panel cut down to that square
 * (tiles.ts); then the copies go and the panel itself, there all along but
 * unseen, takes over.
 */
export function TileFlip({
  rows,
  cols,
  narrow = { rows, cols },
  turn,
  className = "",
  style,
  copy,
  children,
}: {
  /** The panel's size in squares. */
  rows: number;
  cols: number;
  /** Its size on narrow screens, if that's different. */
  narrow?: { rows: number; cols: number };
  /** The page's, or "still" for a panel that stays put. */
  turn: Turn;
  className?: string;
  style?: CSSProperties;
  /** A lighter version to cut the squares from, if there's too much on the panel to copy it that often. */
  copy?: ReactNode;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (turn !== "arriving" || isStill()) return;
    const tiles = cutTiles(panel.current!, "up");
    if (!tiles) return;
    panel.current!.append(tiles);
    return () => tiles.remove();
  }, [turn]);

  return (
    <div ref={panel} className={`tiles ${className}${turn === "still" ? " is-done" : ""}`} style={style} data-wide={`${rows},${cols}`} data-narrow={`${narrow.rows},${narrow.cols}`}>
      <div className="tiles-real">{children}</div>
      {/* Only once the browser is running it: it may show what's saved there. */}
      {copy !== undefined && copy !== children && turn !== "waiting" && (
        <div className="tiles-copy" aria-hidden="true" hidden>
          {copy}
        </div>
      )}
    </div>
  );
}
