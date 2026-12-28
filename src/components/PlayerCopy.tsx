"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { puzzlePicture } from "@/lib/puzzlePicture";
import { wordsOf, type Crossword } from "@/lib/puzzles";

/**
 * What the crossword player looks like, for the squares that turn (TileFlip):
 * there are 200 of them, so the grid is one picture and only the clues in view
 * are here. Only ever drawn in the browser, so it can show the saved letters.
 */
export function PlayerCopy({ puzzle, heading }: { puzzle: Crossword; heading: ReactNode }) {
  const [grid] = useState(() => puzzlePicture(puzzle, savedEntries(puzzle.slug)));
  const words = wordsOf(puzzle);
  // The first ones, as far as they show before scrolling.
  const inView = words.slice(0, 18);
  const columns = (["across", "down"] as const).map((direction) => ({ direction, list: inView.filter((word) => word.direction === direction) })).filter(({ list }) => list.length > 0);
  return (
    <div className="cw-sheet">
      <div className="cw" style={{ "--w": puzzle.grid[0].length, "--h": puzzle.grid.length } as CSSProperties}>
        <div className="cw-play">
          <p className="cw-current">
            <span className="label">
              {words[0].number} {words[0].direction}
            </span>{" "}
            {words[0].clue}
          </p>
          <div className="cw-grid is-picture" style={{ backgroundImage: grid }} />
        </div>
        <div className="cw-side">
          <div className="cw-top">
            {heading}
            <div className="cw-bar">
              <span className="label cw-clock">0:00</span>
              <div className="cw-tools">
                {["check", "reveal", "start over"].map((tool) => (
                  <span key={tool} className="label cw-button">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="cw-clues">
            {columns.map(({ direction, list }) => (
              <section key={direction}>
                <h2 className="label clue-direction">{direction}</h2>
                <ol>
                  {list.map((word) => (
                    <li key={word.number} className="cw-clue">
                      <span className="clue-number">{word.number}</span> {word.clue}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function savedEntries(slug: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(`puzzle:${slug}`) ?? "null")?.entries ?? [];
  } catch {
    return [];
  }
}
