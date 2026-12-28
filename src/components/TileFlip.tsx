"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { session } from "./session";
import { randomDraws, randomRolls, shapeNow, type Turn } from "./useTurning";
import { N } from "@/lib/field";

/** Gives each square the back that matches the crossword under it, so it starts, or ends, as just another square there. */
function matchBacks(copies: HTMLElement, cols: number) {
  const field = [...document.querySelectorAll<HTMLElement>(".title-field")].find((each) => each.offsetWidth);
  const black = session.kept?.[shapeNow()].black;
  if (!field || !black) return;
  // The field is 180 squares across and starts on a whole repeat of the pattern (globals.css).
  const from = field.getBoundingClientRect();
  const { left, top } = copies.getBoundingClientRect();
  const step = from.width / 180;
  const [row, col] = [Math.round((top - from.top) / step), Math.round((left - from.left) / step)];
  [...copies.children].forEach((tile, i) => {
    const at = ((row + Math.floor(i / cols)) % N) * N + ((col + (i % cols)) % N);
    tile.toggleAttribute("data-black", black[at] === "1");
  });
}

/**
 * A panel on the crossword that turns up one square at a time, in a new random
 * order each time, and turns over again when the page is left (useTurning.ts).
 * While it plays, every square is a copy of the panel cut down to that square;
 * then the copies go and the panel itself, there all along but unseen, takes
 * over. `copy` is the panel without its links.
 */
export function TileFlip({
  rows: wideRows,
  cols: wideCols,
  narrow,
  turn: { phase, range },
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
  /** The page's, or STILL for a panel that stays put. */
  turn: Turn;
  className?: string;
  style?: CSSProperties;
  copy: ReactNode;
  children: ReactNode;
}) {
  const most = Math.max(wideRows * wideCols, narrow ? narrow.rows * narrow.cols : 0);
  // Drawn up front, and only put on the page once the browser is running it.
  const [up] = useState(() => randomDraws(most));
  const [away] = useState(() => randomDraws(most));
  const [upRolls] = useState(() => randomRolls(most, "up"));
  const [awayRolls] = useState(() => randomRolls(most, "over"));
  const leaving = phase === "leaving";
  const draws = leaving ? away : phase === "arriving" ? up : null;
  // Only ever turning in the browser, so it can ask which layout is showing.
  const { rows, cols } = draws && narrow && shapeNow() === "narrow" ? narrow : { rows: wideRows, cols: wideCols };
  const turning = draws?.slice(0, rows * cols);

  return (
    <div className={`tiles ${className}${phase === "still" ? " is-done" : ""}`} style={style}>
      <div className="tiles-real">{children}</div>
      {turning && (
        <div
          className="tiles-copies"
          ref={(copies) => {
            if (!copies) return;
            matchBacks(copies, cols);
          }}
          style={{ "--tile-rows": rows } as CSSProperties}
          aria-hidden="true"
          inert
        >
          {turning.map((draw, i) => {
            const [r, c] = [Math.floor(i / cols), i % cols];
            return (
              <div
                key={`${phase}-${i}`}
                className={leaving ? "tile is-away" : "tile"}
                style={{ "--c": c, "--r": r, animationDelay: `${draw * range}ms`, ...(leaving ? awayRolls : upRolls)[i] } as CSSProperties}
              >
                <div className="tile-front">
                  <div className="tile-slice" style={{ "--of-cols": cols, "--of-rows": rows } as CSSProperties}>
                    {copy}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
