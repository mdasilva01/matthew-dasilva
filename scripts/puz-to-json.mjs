#!/usr/bin/env node
// Convert a Crosserville export, .ipuz (preferred: it keeps shaded and
// circled squares) or Across Lite .puz, into the site's puzzle JSON
// (src/lib/puzzles.ts, type Crossword).
//
//   node scripts/puz-to-json.mjs "My Puzzle.ipuz" my-puzzle [crossword|mini]
//     > src/content/puzzles/my-puzzle.json
//
// Then import the file in src/lib/puzzles.ts and add it to allPuzzles.
// Rebuses aren't carried over (the player doesn't do them).

import { readFileSync } from "node:fs";

const [file, slug, kind] = process.argv.slice(2);
if (!file || !slug) {
  console.error('usage: node scripts/puz-to-json.mjs <file.puz> <slug> [crossword|mini]');
  process.exit(1);
}

const { title, author, grid, clues, shaded, circled } = file.toLowerCase().endsWith(".ipuz") ? readIpuz() : readPuz();
const width = grid[0].length;

function numbering(grid) {
  // Clue numbers by square in reading order, as the player works them out.
  const height = grid.length;
  const width = grid[0].length;
  const open = (r, c) => r >= 0 && c >= 0 && r < height && c < width && grid[r][c] !== ".";
  const starts = [];
  let number = 0;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (!open(r, c)) continue;
      const a = !open(r, c - 1) && open(r, c + 1);
      const d = !open(r - 1, c) && open(r + 1, c);
      if (a || d) starts.push({ number: ++number, a, d });
    }
  }
  return starts;
}

function readIpuz() {
  const data = JSON.parse(readFileSync(file, "utf8"));
  const value = (cell) => (cell && typeof cell === "object" ? cell.value ?? cell.cell : cell);
  const style = (cell) => (cell && typeof cell === "object" ? cell.style : undefined);
  const grid = data.solution.map((row, r) =>
    row
      .map((cell, c) => {
        const v = value(cell);
        const block = v === null || v === "#" || value(data.puzzle[r][c]) === "#" || data.puzzle[r][c] === null;
        return block ? "." : String(v).charAt(0).toUpperCase();
      })
      .join(""),
  );
  const shaded = [];
  const circled = [];
  data.puzzle.forEach((row, r) =>
    row.forEach((cell, c) => {
      const s = style(cell);
      if (!s) return;
      if (s.shapebg === "circle") circled.push(r * row.length + c);
      else if (s.color || s.highlight || s.colorbg) shaded.push(r * row.length + c);
    }),
  );
  const clues = { across: {}, down: {} };
  for (const [dir, list] of Object.entries(data.clues ?? {})) {
    const key = dir.toLowerCase().startsWith("across") ? "across" : "down";
    for (const clue of list) {
      const [n, text] = Array.isArray(clue) ? clue : [clue.number, clue.clue];
      clues[key][n] = text;
    }
  }
  // Check the file's numbers against the grid's.
  const starts = numbering(grid);
  for (const { number, a, d } of starts) {
    if (a && !(number in clues.across)) console.error(`warning: no clue for ${number} Across`);
    if (d && !(number in clues.down)) console.error(`warning: no clue for ${number} Down`);
  }
  return { title: data.title, author: data.author, grid, clues, shaded, circled };
}

function readPuz() {
  const buf = readFileSync(file);
  if (buf.toString("latin1", 2, 14) !== "ACROSS&DOWN\0") throw new Error("not a .puz file");
  const width = buf[0x2c];
  const height = buf[0x2d];
  const clueCount = buf.readUInt16LE(0x2e);
  const solution = buf.toString("latin1", 0x34, 0x34 + width * height);

  // After the solution and the player's fill: NUL-terminated strings.
  let at = 0x34 + 2 * width * height;
  const next = () => {
    const end = buf.indexOf(0, at);
    const text = buf.toString("latin1", at, end);
    at = end + 1;
    return text;
  };
  const title = next();
  const author = next();
  next(); // copyright
  const clueTexts = Array.from({ length: clueCount }, next);

  const grid = Array.from({ length: height }, (_, r) => solution.slice(r * width, (r + 1) * width).replace(/[^A-Z.]/gi, "X").toUpperCase());
  const open = (r, c) => r >= 0 && c >= 0 && r < height && c < width && grid[r][c] !== ".";

  // .puz lists clues by square in reading order: a square's across clue, then its down clue.
  const clues = { across: {}, down: {} };
  let number = 0;
  let i = 0;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (!open(r, c)) continue;
      const a = !open(r, c - 1) && open(r, c + 1);
      const d = !open(r - 1, c) && open(r + 1, c);
      if (!a && !d) continue;
      number++;
      if (a) clues.across[number] = clueTexts[i++];
      if (d) clues.down[number] = clueTexts[i++];
    }
  }
  if (i !== clueCount) console.error(`warning: used ${i} of ${clueCount} clues`);
  return { title, author, grid, clues, shaded: [], circled: [] };
}

const puzzle = {
  slug,
  kind: kind ?? (width <= 7 ? "mini" : "crossword"),
  title: title || slug,
  ...(author && { author }),
  grid,
  ...(shaded.length && { shaded }),
  ...(circled.length && { circled }),
  clues,
};
process.stdout.write(JSON.stringify(puzzle, null, 2) + "\n");
