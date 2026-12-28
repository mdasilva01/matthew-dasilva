"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { TileFlip } from "./TileFlip";
import { isPlainClick, type Turn } from "./useTurning";
import { contact, gridNumbers, type GridWord } from "@/lib/content";

const [ROWS, COLS] = [9, 6];
/** Squares in the panel. */
export const PANEL = ROWS * COLS;

type Row = { word: GridWord; index: number; number: number };

/**
 * The clues, six squares by nine, with the contact links in the last row. On
 * the title page and on every page made of the crossword (PageBoard), where
 * `current` is the page you're on.
 */
export function CluePanel({
  words,
  active,
  current,
  onPoint,
  onLeave,
  onGo,
  isReady = () => true,
  turn,
  className = "",
}: {
  words: GridWord[];
  active: number | null;
  current?: string;
  onPoint: (index: number) => void;
  onLeave: () => void;
  /** Follow a clue to its page. */
  onGo: (href: string) => void;
  /** Can this clue be followed yet? If not, the first tap only points at it. */
  isReady?: (index: number) => boolean;
  turn: Turn;
  className?: string;
}) {
  // Whether the clue being pressed was ready when the press began.
  const wasReady = useRef(true);
  const numbers = gridNumbers(words);
  const columns = (["Across", "Down"] as const).map((direction) => ({
    direction,
    rows: words
      .map((word, index) => ({ word, index, number: numbers.get(`${word.row},${word.col}`)! }))
      .filter(({ word }) => word.href && word.direction === direction)
      .sort((a, b) => a.number - b.number),
  }));
  const look = ({ word, index }: Row) => `clue-link${active === index ? " is-active" : ""}${word.href === current ? " is-current" : ""}`;

  return (
    <TileFlip
      rows={ROWS}
      cols={COLS}
      turn={turn}
      className={`clue-panel ${className}`}
      copy={
        <div>
          <div className="clue-index">
            <Columns
              columns={columns}
              render={(row) => (
                <span className={look(row)}>
                  <Clue {...row} />
                </span>
              )}
            />
          </div>
          <div className="title-contact">
            {contact.map((item) => (
              <span key={item.label} className="label">
                {item.label}
              </span>
            ))}
          </div>
        </div>
      }
    >
      <div>
        <nav className="clue-index" aria-label="Pages">
          <Columns
            columns={columns}
            render={(row) => (
              <Link
                href={row.word.href!}
                className={look(row)}
                aria-current={row.word.href === current ? "page" : undefined}
                onPointerDown={() => {
                  wasReady.current = isReady(row.index);
                }}
                onClick={(event) => {
                  const ready = wasReady.current;
                  wasReady.current = true;
                  onPoint(row.index);
                  if (ready && !isPlainClick(event)) return;
                  event.preventDefault();
                  if (ready) onGo(row.word.href!);
                }}
                onMouseEnter={() => onPoint(row.index)}
                onMouseLeave={onLeave}
                onFocus={() => onPoint(row.index)}
                onBlur={onLeave}
              >
                <Clue {...row} />
                <span className="visually-hidden"> ({row.word.answer.toLowerCase()} page)</span>
              </Link>
            )}
          />
        </nav>
        <nav className="title-contact" aria-label="Contact">
          {contact.map((item) => (
            <a key={item.label} href={item.href} data-curve={item.curve} className="label">
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </TileFlip>
  );
}

function Clue({ word, number }: Row) {
  return (
    <>
      <span className="clue-number">{number}</span> <span className="clue-text">{word.clue}</span>
    </>
  );
}

function Columns({ columns, render }: { columns: { direction: string; rows: Row[] }[]; render: (row: Row) => ReactNode }) {
  return columns.map(({ direction, rows }) => (
    <div key={direction} className="clue-column">
      <h2 className="grid-letters clue-direction">{direction}</h2>
      <ol>
        {rows.map((row) => (
          <li key={row.word.answer}>{render(row)}</li>
        ))}
      </ol>
    </div>
  ));
}
