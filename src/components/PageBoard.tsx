"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CluePanel, PANEL } from "./CluePanel";
import { usePatterns } from "./PatternsProvider";
import { Square } from "./Squares";
import { TileFlip } from "./TileFlip";
import { keepFound, keepPatterns, placed, session } from "./session";
import { useStretch } from "./useStretch";
import { STILL, isPlainClick, useTurning } from "./useTurning";
import { clueIn, everywhere, gridWords } from "@/lib/content";

/** Squares the way back takes up, in one row. */
const BACK = 5;
/** The crossword goes out of focus behind a puzzle. Off for now: true brings it back. */
const BLURS = false;
/** How long the crossword takes to come back into focus as the puzzles are left, in ms. */
const UNBLUR = 900;

/** A sheet of paper on the crossword, some whole number of squares each way. */
export type Block = {
  key: string;
  /** Which half of a wide screen it's in; both are eight squares across. */
  side: "left" | "right";
  rows: number;
  /** 8 unless said; 17 is right across a wide screen. */
  cols?: number;
  /** No gap before it: it shares an edge with the last one. */
  isJoined?: boolean;
  content: ReactNode;
  /** What turns, if not simply the content (players would each load again). */
  copy?: ReactNode;
  /** As tall as what's in it: `rows` are then only the squares that turn. For a page's only block. */
  narrow?: { rows: number; cols: number };
};

/**
 * A block's size on narrow screens, whose squares are the title page's: ten
 * across, where a column on a wide screen has eight. A sheet is as many more
 * squares each way, so what's on it stays the size it was (globals.css,
 * --sheet-step). A strip stays one square high.
 */
const onNarrow = ({ rows, cols = 8, narrow }: Block) => narrow ?? { rows: rows === 1 ? 1 : Math.ceil((rows * 10) / 8), cols: (cols * 10) / 8 };

/** Blocks one under another a square apart, side by side while they're joined and fit in `width`: each one's [row, col]. */
function stack(blocks: { key: string; rows: number; cols?: number; isJoined?: boolean }[], width: number): Map<string, [number, number]> {
  const places = new Map<string, [number, number]>();
  let [top, bottom, right] = [0, -1, width];
  for (const { key, rows, cols = 8, isJoined } of blocks) {
    if (!isJoined || right + cols > width) {
      top = bottom + (isJoined ? 0 : 1);
      right = 0;
    }
    places.set(key, [top, right]);
    right += cols;
    bottom = Math.max(bottom, top + rows);
  }
  return places;
}

/**
 * A page laid on the title page's crossword: the same black squares and the
 * same clues in the same place, with the page's word across the top (not on a
 * page under it, a project's or a puzzle's) and its
 * `blocks` where the grid was, turning up square by square. On narrow screens
 * the page comes first and the clues after it.
 *
 * Wide screens have the blocks in two columns; narrow ones, all in one, in the
 * order given.
 */
export function PageBoard({
  href,
  blocks,
  back = { href: "/", label: everywhere.backToTitle },
}: {
  /** The page, or for a page under it (a puzzle), the one it belongs to. */
  href: string;
  blocks: Block[];
  back?: { href: string; label: string };
}) {
  const isUnder = usePathname() !== href;
  const shown = usePatterns();
  const [panelUp] = useState(() => session.panelUp);
  const [active, setActive] = useState<number | null>(null);
  const page = useRef<HTMLDivElement>(null);
  useStretch(page);

  const wide = useMemo(() => placed(shown.wide), [shown]);
  const narrow = useMemo(() => placed(shown.narrow), [shown]);
  const index = gridWords.findIndex((word) => word.href === href);
  const { answer } = gridWords[index];
  const count = (of: (block: Block) => { rows: number; cols?: number }, withPanel: boolean) =>
    BACK + (isUnder ? 0 : answer.length) + (withPanel ? PANEL : 0) + blocks.map(of).reduce((sum, { rows, cols = 8 }) => sum + rows * cols, 0);
  const counts = (withPanel: boolean) => ({ wide: count((block) => block, withPanel), narrow: count(onNarrow, withPanel) });
  const { turn, go } = useTurning({ wait: 100, up: counts(!panelUp), over: counts(false) });

  // Behind a puzzle (not the list of them) the crossword goes slowly out of focus, once the page has
  // landed. It stays so from one to the next, and comes back
  // into focus as they're left, before anything turns over.
  const canBlur = BLURS && href === "/puzzles" && isUnder;
  const [wasBlurred] = useState(() => session.isBlurred);
  const [hasLanded, setHasLanded] = useState(false);
  if (turn.phase === "still" && !hasLanded) setHasLanded(true);
  const [next, setNext] = useState<string | null>(null);
  const isBlurred = canBlur && (wasBlurred || hasLanded) && (!next || next.startsWith("/puzzles/"));
  const leave = (to: string) => {
    if (next) return;
    setNext(to);
    go(to, isBlurred && !to.startsWith("/puzzles/") ? UNBLUR : 0);
  };
  useEffect(() => {
    session.isBlurred = isBlurred;
    return () => {
      session.isBlurred = false;
    };
  }, [isBlurred]);
  const leaveTime = next ? ({ "--blur-time": `${UNBLUR}ms` } as CSSProperties) : undefined;

  const places = useMemo(() => {
    const sides = new Map([...stack(blocks.filter((block) => block.side === "left"), 8)].map(([key, [row, col]]) => [key, [row, col]]));
    stack(blocks.filter((block) => block.side === "right"), 8).forEach(([row, col], key) => sides.set(key, [row, col + 9]));
    return { wide: sides, narrow: stack(blocks.map((block) => ({ ...block, ...onNarrow(block) })), 10) };
  }, [blocks]);
  const isTall = blocks.some((block) => block.narrow);

  useEffect(() => {
    keepPatterns(shown);
    session.panelUp = true;
    // You're on its page, so its word is found.
    keepFound(new Set([...session.found, index]));
  }, [shown, index]);

  const panel = { active, current: href, onPoint: setActive, onLeave: () => setActive(null), onGo: (to: string) => (to !== href || isUnder) && leave(to), turn: panelUp ? STILL : turn };

  const heading = (
    <span className="xw grid-letters" style={{ "--rows": 1, "--cols": answer.length } as CSSProperties}>
      {[...answer].map((letter, i) => (
        <span key={i} className="xw-cell is-open" style={{ "--r": 0, "--c": i } as CSSProperties}>
          {/* The number can differ between the two grids. */}
          <Square
            letter={letter}
            number={
              i === 0 ? (
                <>
                  <span className="only-wide">{clueIn(wide, href).number}</span>
                  <span className="only-narrow">{clueIn(narrow, href).number}</span>
                </>
              ) : undefined
            }
            flip={false}
          />
        </span>
      ))}
    </span>
  );

  return (
    <div ref={page} className="page-board">
      <div className="page-field only-wide" aria-hidden="true">
        <div className="title-field" style={{ "--field": shown.wide.field } as CSSProperties} />
      </div>
      <div className="page-field only-narrow" aria-hidden="true">
        <div className="title-field" style={{ "--field": shown.narrow.field } as CSSProperties} />
      </div>

      {canBlur && <div className={`page-blur${isBlurred ? " is-on" : ""}`} style={leaveTime} aria-hidden="true" />}

      <CluePanel words={wide} className="only-wide" {...panel} />

      <div className="page-content">
        <header className={`page-head${isUnder ? " is-under" : ""}`}>
          {/* A project's or a puzzle's page has its own name as its heading, on its paper. */}
          {!isUnder && (
            <h1 aria-label={answer} style={{ "--cols": answer.length } as CSSProperties}>
              <TileFlip rows={1} cols={answer.length} turn={turn} className="page-word">
                {heading}
              </TileFlip>
            </h1>
          )}
          <TileFlip rows={1} cols={BACK} turn={turn} className="page-back">
            <Link
              href={back.href}
              className="hand"
              prefetch
              onClick={(event) => {
                if (!isPlainClick(event)) return;
                event.preventDefault();
                leave(back.href);
              }}
            >
              {back.label}
            </Link>
          </TileFlip>
        </header>
        <div
          className={`page-blocks${isTall ? " is-tall" : ""}`}
          // Links to the site's other pages turn this one over first.
          onClickCapture={(event) => {
            const link = event.target instanceof Element ? event.target.closest("a") : null;
            if (!link || link.target || !link.getAttribute("href")?.startsWith("/") || !isPlainClick(event)) return;
            event.preventDefault();
            leave(link.getAttribute("href")!);
          }}
        >
          {blocks.map((block) => {
            const { key, rows, cols = 8, content, copy } = block;
            const narrow = onNarrow(block);
            const [[row, col], [narrowRow, narrowCol]] = [places.wide.get(key)!, places.narrow.get(key)!];
            const style = { "--rows": rows, "--cols": cols, "--row": row + 1, "--col": col + 1, "--narrow-row": narrowRow + 1, "--narrow-col": narrowCol + 1, "--narrow-rows": narrow.rows, "--narrow-cols": narrow.cols };
            return (
              <TileFlip key={key} rows={rows} cols={cols} narrow={narrow} turn={turn} className="page-block" style={style as CSSProperties} copy={copy}>
                {content}
              </TileFlip>
            );
          })}
        </div>
      </div>

      <CluePanel words={narrow} className="only-narrow" {...panel} />
    </div>
  );
}
