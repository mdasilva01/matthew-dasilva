"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ContactLinks } from "./links";
import { TileFlip } from "./TileFlip";
import { isPlainClick, wordTime, type Turn } from "./useTurning";
import { gridNumbers, keyOf, wordsOn, type Shape } from "@/lib/content";

/**
 * The clues, six squares by nine, with the contact links in the last row. On
 * the title page and on every page made of the crossword (PageBoard), where
 * `current` is the page you're on.
 */
export function CluePanel({
  shape,
  active,
  current,
  onPoint,
  onLeave,
  onGo,
  isReady = () => true,
  turn,
  className = "",
}: {
  /** The screens it's for, whose grid it goes with. */
  shape: Shape;
  active: number | null;
  current?: string;
  onPoint: (index: number) => void;
  onLeave: () => void;
  /** Follow a clue to its page. */
  onGo: (href: string) => void;
  /** Is its word there to be read? If not, a tap turns the word over first, then follows the clue. */
  isReady?: (index: number) => boolean;
  turn: Turn;
  className?: string;
}) {
  // Whether the clue being pressed was ready when the press began.
  const wasReady = useRef(true);
  /** Waiting to go, while the word turns over. */
  const goTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(goTimer.current), []);
  const words = wordsOn[shape];
  const numbers = gridNumbers(words);
  // On narrow screens the grid is turned on its side, so Down first keeps the clues in the same order.
  const directions = shape === "narrow" ? (["Down", "Across"] as const) : (["Across", "Down"] as const);
  const columns = directions.map((direction) => ({
    direction,
    rows: words
      .map((word, index) => ({ word, index, number: numbers.get(keyOf(word))! }))
      .filter(({ word }) => word.href && word.direction === direction)
      .sort((a, b) => a.number - b.number),
  }));

  return (
    <TileFlip rows={9} cols={6} turn={turn} className={`clue-panel ${className}`}>
      <div>
        <nav className="clue-index" aria-label="Pages">
          {columns.map(({ direction, rows }) => (
            <div key={direction}>
              <h2 className="grid-letters clue-direction">{direction}</h2>
              <ol>
                {rows.map(({ word: { answer, clue, href }, index, number }) => (
                  <li key={answer}>
                    <Link
                      href={href!}
                      prefetch
                      className={`clue-link${active === index ? " is-active" : ""}${href === current ? " is-current" : ""}`}
                      aria-current={href === current ? "page" : undefined}
                      onPointerDown={() => {
                        wasReady.current = isReady(index);
                      }}
                      onClick={(event) => {
                        const ready = wasReady.current;
                        wasReady.current = true;
                        onPoint(index);
                        if (!isPlainClick(event)) return;
                        event.preventDefault();
                        clearTimeout(goTimer.current);
                        if (ready) onGo(href!);
                        else goTimer.current = setTimeout(() => onGo(href!), wordTime(answer.length));
                      }}
                      onMouseEnter={() => onPoint(index)}
                      onMouseLeave={onLeave}
                      onFocus={() => onPoint(index)}
                      onBlur={onLeave}
                    >
                      <span className="clue-number">{number}</span> <span>{clue}</span>
                      <span className="visually-hidden"> ({answer.toLowerCase()} page)</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </nav>
        <ContactLinks className="title-contact" />
      </div>
    </TileFlip>
  );
}
