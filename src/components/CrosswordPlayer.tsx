"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useWholeSquares } from "./useWholeSquares";
import { puzzlesCopy } from "@/lib/content";
import { wordsOf, type Puzzle, type Word } from "@/lib/puzzles";

// Play a crossword on the page, in the site's squares.
//   Click a square to select it (again to switch Across/Down); type; Backspace;
//   arrows move (or turn); Tab / Shift+Tab jump between clues; Space turns.
//   Check and reveal by square, word or puzzle; a timer; progress kept in the
//   browser (localStorage), so a half-done grid is there when you come back.
//   On touch screens an on-screen keyboard stands in, so the phone's own
//   keyboard doesn't cover the grid.

type Direction = Word["direction"];
type Scope = "square" | "word" | "puzzle";
type Saved = { entries: string[]; wrong: number[]; revealed: number[]; seconds: number };

const crossing = (direction: Direction): Direction => (direction === "across" ? "down" : "across");

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

export function CrosswordPlayer({ puzzle, heading }: { puzzle: Puzzle; heading: ReactNode }) {
  const sheet = useWholeSquares();
  const height = puzzle.grid.length;
  const width = puzzle.grid[0].length;
  const solution = useMemo(() => puzzle.grid.join(""), [puzzle]);
  const words = useMemo(() => wordsOf(puzzle), [puzzle]);
  const storageKey = `puzzle:${puzzle.slug}`;
  const shaded = useMemo(() => new Set(puzzle.shaded ?? []), [puzzle]);
  const circled = useMemo(() => new Set(puzzle.circled ?? []), [puzzle]);

  // For each square: its number, and its across and down word (index into words).
  const layout = useMemo(() => {
    const across: (number | undefined)[] = [];
    const down: (number | undefined)[] = [];
    const numbers: (number | undefined)[] = [];
    words.forEach((word, index) => {
      numbers[word.cells[0]] = word.number;
      word.cells.forEach((cell) => ((word.direction === "across" ? across : down)[cell] = index));
    });
    return { across, down, numbers };
  }, [words]);

  const firstOpen = solution.search(/[^.]/);
  const [entries, setEntries] = useState<string[]>(() => Array(solution.length).fill(""));
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [seconds, setSeconds] = useState(0);
  const [cursor, setCursor] = useState(firstOpen);
  const [direction, setDirection] = useState<Direction>("across");
  const [loaded, setLoaded] = useState(false);
  const [menu, setMenu] = useState<"check" | "reveal" | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Load saved progress once (after the first render, so the server's HTML
  // and the browser's first render agree), then keep saving it.
  /* eslint-disable react-hooks/set-state-in-effect -- restoring from localStorage after hydration */
  useEffect(() => {
    try {
      const saved: Saved | null = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (saved && saved.entries.length === solution.length) {
        setEntries(saved.entries);
        setWrong(new Set(saved.wrong));
        setRevealed(new Set(saved.revealed));
        setSeconds(saved.seconds);
      }
    } catch {}
    setLoaded(true);
  }, [storageKey, solution.length]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!loaded) return;
    const saved: Saved = { entries, wrong: [...wrong], revealed: [...revealed], seconds };
    localStorage.setItem(storageKey, JSON.stringify(saved));
  }, [loaded, storageKey, entries, wrong, revealed, seconds]);

  const filled = entries.every((entry, i) => solution[i] === "." || entry !== "");
  const correct = filled && entries.every((entry, i) => solution[i] === "." || entry === solution[i]);
  const done = loaded && correct;

  // The timer runs while the puzzle is unsolved and the tab is visible.
  useEffect(() => {
    if (!loaded || done) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [loaded, done]);

  const focusGrid = () => gridRef.current?.focus({ preventScroll: true });

  const wordAt = (cell: number, dir: Direction) => (dir === "across" ? layout.across : layout.down)[cell];
  const activeIndex = wordAt(cursor, direction) ?? wordAt(cursor, crossing(direction));
  const activeWord: Word | undefined = activeIndex === undefined ? undefined : words[activeIndex];
  const activeDirection = activeWord?.direction ?? direction;
  const crossIndex = wordAt(cursor, crossing(activeDirection));
  const activeCells = useMemo(() => new Set(activeWord?.cells ?? []), [activeWord]);

  const select = useCallback((cell: number, dir: Direction) => {
    setCursor(cell);
    setDirection(dir);
    setMenu(null);
  }, []);

  const goToWord = (index: number) => {
    const word = words[index];
    const empty = word.cells.find((cell) => entries[cell] === "");
    select(empty ?? word.cells[0], word.direction);
  };

  const step = (by: number) => {
    // Next/previous word in clue order, wrapping.
    const index = activeIndex ?? 0;
    goToWord((index + by + words.length) % words.length);
  };

  const setEntry = (cell: number, letter: string) => {
    if (done) return;
    setEntries((current) => {
      const next = [...current];
      next[cell] = letter;
      return next;
    });
    if (wrong.has(cell)) {
      const nextWrong = new Set(wrong);
      nextWrong.delete(cell);
      setWrong(nextWrong);
    }
  };

  const type = (letter: string) => {
    if (done || !activeWord) return;
    setEntry(cursor, letter);
    const at = activeWord.cells.indexOf(cursor);
    if (at < activeWord.cells.length - 1) {
      setCursor(activeWord.cells[at + 1]);
    } else {
      // End of the word: on to the next clue that still has a gap.
      for (let k = 1; k <= words.length; k++) {
        const index = ((activeIndex ?? 0) + k) % words.length;
        const empty = words[index].cells.find((cell) => cell !== cursor && entries[cell] === "");
        if (empty !== undefined) return select(empty, words[index].direction);
      }
    }
  };

  const backspace = () => {
    if (done || !activeWord) return;
    if (entries[cursor] !== "") return setEntry(cursor, "");
    const at = activeWord.cells.indexOf(cursor);
    if (at > 0) {
      const previous = activeWord.cells[at - 1];
      setCursor(previous);
      setEntry(previous, "");
    }
  };

  const move = (dr: number, dc: number) => {
    const dir: Direction = dr === 0 ? "across" : "down";
    if (dir !== activeDirection && wordAt(cursor, dir) !== undefined) return setDirection(dir);
    let r = Math.floor(cursor / width) + dr;
    let c = (cursor % width) + dc;
    while (r >= 0 && c >= 0 && r < height && c < width) {
      if (solution[r * width + c] !== ".") return setCursor(r * width + c);
      r += dr;
      c += dc;
    }
  };

  const turn = () => {
    const other = crossing(activeDirection);
    if (wordAt(cursor, other) !== undefined) setDirection(other);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) type(key.toUpperCase());
    else if (key === "Backspace" || key === "Delete") backspace();
    else if (key === "ArrowLeft") move(0, -1);
    else if (key === "ArrowRight") move(0, 1);
    else if (key === "ArrowUp") move(-1, 0);
    else if (key === "ArrowDown") move(1, 0);
    else if (key === "Tab") step(event.shiftKey ? -1 : 1);
    else if (key === " ") turn();
    // Tab goes from clue to clue, so this is the way out for a keyboard.
    else if (key === "Escape") sheet.current?.querySelector<HTMLElement>(".cw-tools button:enabled")?.focus();
    else return;
    event.preventDefault();
  };

  const clickCell = (cell: number) => {
    // The first click into the grid only selects; after that, clicking the
    // selected square again turns Across/Down.
    const wasFocused = document.activeElement === gridRef.current;
    focusGrid();
    if (cell === cursor && wasFocused) turn();
    else select(cell, wordAt(cell, direction) !== undefined ? direction : crossing(direction));
  };

  const scope = (what: Scope) =>
    what === "square" ? [cursor] : what === "word" ? (activeWord?.cells ?? []) : [...solution].flatMap((ch, i) => (ch === "." ? [] : [i]));

  const check = (what: Scope) => {
    const next = new Set(wrong);
    scope(what).forEach((cell) => entries[cell] !== "" && entries[cell] !== solution[cell] && next.add(cell));
    setWrong(next);
    setMenu(null);
    focusGrid();
  };

  const reveal = (what: Scope) => {
    const cells = scope(what).filter((cell) => entries[cell] !== solution[cell]);
    const nextEntries = [...entries];
    const nextRevealed = new Set(revealed);
    const nextWrong = new Set(wrong);
    cells.forEach((cell) => {
      nextEntries[cell] = solution[cell];
      nextRevealed.add(cell);
      nextWrong.delete(cell);
    });
    setEntries(nextEntries);
    setRevealed(nextRevealed);
    setWrong(nextWrong);
    setMenu(null);
    focusGrid();
  };

  const restart = () => {
    setEntries(Array(solution.length).fill(""));
    setWrong(new Set());
    setRevealed(new Set());
    setSeconds(0);
    select(firstOpen, "across");
  };

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const columns = (["across", "down"] as const).map((dir) => ({
    dir,
    list: words.map((word, index) => ({ word, index })).filter(({ word }) => word.direction === dir),
  }));

  return (
    <div ref={sheet} className="cw-sheet">
      <div className={`cw${done ? " is-done" : ""}`} style={{ "--w": width, "--h": height } as CSSProperties}>
        <div>
          <p className="cw-current" aria-live="polite">
            {activeWord && (
              <>
                <span className="label">
                  {activeWord.number} {activeWord.direction}
                </span>{" "}
                {activeWord.clue}
                <span className="visually-hidden">
                  {` Square ${activeWord.cells.indexOf(cursor) + 1} of ${activeWord.cells.length}, ${entries[cursor] || "blank"}.`}
                </span>
              </>
            )}
          </p>

          <div
            ref={gridRef}
            className="cw-grid grid-letters"
            data-pieces="placed"
            tabIndex={0}
            role="application"
            aria-label={`${puzzle.title}, ${width} by ${height}. Type to fill the selected square, arrows to move, Space to turn, Tab for the next clue, Escape to leave.`}
            onKeyDown={onKeyDown}
          >
            {[...solution].map((ch, cell) => {
              const r = Math.floor(cell / width);
              const c = cell % width;
              // Where it goes, said outright: the squares that turn have only some of them (tiles.ts).
              const place = { gridRow: r + 1, gridColumn: c + 1 };
              if (ch === ".") return <span key={cell} className="cw-cell is-black" style={place} aria-hidden="true" />;
              const classes = [
                "cw-cell",
                cell === cursor && "is-cursor",
                activeCells.has(cell) && "is-word",
                wrong.has(cell) && "is-wrong",
                revealed.has(cell) && "is-revealed",
                shaded.has(cell) && "is-shaded",
                circled.has(cell) && "is-circled",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <span key={cell} className={classes} style={{ ...place, "--d": `${(r + c) * 45}ms` } as CSSProperties} onMouseDown={(e) => e.preventDefault()} onClick={() => clickCell(cell)}>
                  {layout.numbers[cell] !== undefined && <span className="cw-number">{layout.numbers[cell]}</span>}
                  <span className="cw-letter">{entries[cell]}</span>
                </span>
              );
            })}
          </div>

          <p className="hand cw-message">
            {done ? (revealed.size > 0 ? puzzlesCopy.solvedWithHelp : puzzlesCopy.solved).replace("0:00", clock) : filled ? puzzlesCopy.wrong : null}
          </p>

          <div className="cw-keys" aria-hidden="true">
            {KEY_ROWS.map((row, i) => (
              <div key={row} className="cw-key-row">
                {i === 2 && (
                  <button type="button" className="cw-key is-wide" onClick={turn} tabIndex={-1}>
                    ⇄
                  </button>
                )}
                {[...row].map((letter) => (
                  <button key={letter} type="button" className="cw-key grid-letters" onClick={() => type(letter)} tabIndex={-1}>
                    {letter}
                  </button>
                ))}
                {i === 2 && (
                  <button type="button" className="cw-key is-wide" onClick={backspace} tabIndex={-1}>
                    ⌫
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="cw-side">
          <div className="cw-top">
            {heading}
            <div className="cw-bar">
              <span className="label cw-clock" aria-label={`Time ${clock}`}>
                {clock}
              </span>
              <div className="cw-tools">
                {(["check", "reveal"] as const).map((kind) => (
                  <div key={kind} className="cw-tool">
                    <button type="button" className="label cw-button" aria-expanded={menu === kind} onClick={() => setMenu(menu === kind ? null : kind)} disabled={done}>
                      {kind}
                    </button>
                    {menu === kind && (
                      <div className="cw-menu">
                        {(["square", "word", "puzzle"] as const).map((what) => (
                          <button key={what} type="button" className="label cw-button" onClick={() => (kind === "check" ? check(what) : reveal(what))}>
                            {what}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <button type="button" className="label cw-button" onClick={restart}>
                  start over
                </button>
              </div>
            </div>
          </div>
          <div className="cw-clues" data-scrolls>
            {columns.map(({ dir, list }) => (
              <section key={dir}>
                <h2 className="label clue-direction">{dir}</h2>
                <ol data-pieces="flow">
                  {list.map(({ word, index }) => {
                    const solved = word.cells.every((cell) => entries[cell] !== "");
                    return (
                      <li key={index}>
                        <button
                          type="button"
                          className={`cw-clue${index === activeIndex ? " is-active" : ""}${index === crossIndex ? " is-cross" : ""}${solved ? " is-filled" : ""}`}
                          onClick={() => {
                            goToWord(index);
                            focusGrid();
                          }}
                        >
                          <span className="clue-number">{word.number}</span> {word.clue}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
