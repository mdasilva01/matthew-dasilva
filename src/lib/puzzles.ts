// The puzzles on /puzzles: one JSON file each in src/content/puzzles.
// Crosswords come from Crosserville .ipuz or .puz exports (scripts/puz-to-json.mjs).
// Add a file, then list it below.

import coolDown from "@/content/puzzles/cool-down.json";
import doubleSpeak from "@/content/puzzles/double-speak.json";
import ego from "@/content/puzzles/ego.json";
import brownDining from "@/content/puzzles/brown-dining.json";
import parallels from "@/content/puzzles/parallels.json";
import fiction from "@/content/puzzles/fiction.json";
import rituals from "@/content/puzzles/rituals.json";
import thresholds from "@/content/puzzles/thresholds.json";

export type Crossword = {
  slug: string;
  kind: "crossword" | "mini";
  title: string;
  author?: string;
  note?: string;
  /** One string per row; "." is a black square. */
  grid: string[];
  /** Shaded and circled squares (row * width + col), for themes. */
  shaded?: number[];
  circled?: number[];
  /** Keyed by clue number. */
  clues: { across: Record<string, string>; down: Record<string, string> };
};

export type Puzzle = Crossword;

export const allPuzzles: Puzzle[] = [
  ego as Crossword,
  thresholds as Crossword,
  fiction as Crossword,
  rituals as Crossword,
  parallels as Crossword,
  brownDining as Crossword,
  doubleSpeak as Crossword,
  coolDown as Crossword,
];

export function puzzleBySlug(slug: string): Puzzle | undefined {
  return allPuzzles.find((puzzle) => puzzle.slug === slug);
}

export type Word = { number: number; direction: "across" | "down"; cells: number[]; clue: string };

/** The grid's numbered words, in clue order (across, then down). Cells are row * width + col. */
export function wordsOf(puzzle: Crossword): Word[] {
  const height = puzzle.grid.length;
  const width = puzzle.grid[0].length;
  const open = (r: number, c: number) => r >= 0 && c >= 0 && r < height && c < width && puzzle.grid[r][c] !== ".";
  const across: Word[] = [];
  const down: Word[] = [];
  let number = 0;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (!open(r, c)) continue;
      const startsAcross = !open(r, c - 1) && open(r, c + 1);
      const startsDown = !open(r - 1, c) && open(r + 1, c);
      if (!startsAcross && !startsDown) continue;
      number++;
      if (startsAcross) {
        const cells = [];
        for (let k = c; open(r, k); k++) cells.push(r * width + k);
        across.push({ number, direction: "across", cells, clue: puzzle.clues.across[number] ?? "" });
      }
      if (startsDown) {
        const cells = [];
        for (let k = r; open(k, c); k++) cells.push(k * width + c);
        down.push({ number, direction: "down", cells, clue: puzzle.clues.down[number] ?? "" });
      }
    }
  }
  return [...across, ...down];
}
