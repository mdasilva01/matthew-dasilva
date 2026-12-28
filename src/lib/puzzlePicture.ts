import { wordsOf, type Crossword } from "./puzzles";

/**
 * A puzzle's grid as one background picture: its black squares and lines, and
 * with `entries`, its numbers, shading, circles and the letters filled in.
 */
export function puzzlePicture(puzzle: Crossword, entries?: string[]): string {
  const [height, width] = [puzzle.grid.length, puzzle.grid[0].length];
  const at = (cell: number) => [cell % width, Math.floor(cell / width)];
  const box = (cell: number) => `M${at(cell).join(" ")}h1v1h-1z`;
  const black = [...puzzle.grid.join("")].flatMap((ch, cell) => (ch === "." ? [cell] : []));
  let lines = "";
  for (let r = 1; r < height; r++) lines += `M0 ${r}h${width}`;
  for (let c = 1; c < width; c++) lines += `M${c} 0v${height}`;

  let detail = "";
  if (entries) {
    const text = (cell: number, dx: number, dy: number, size: number, value: string | number, style: string) => `<text x="${at(cell)[0] + dx}" y="${at(cell)[1] + dy}" font-size="${size}" ${style}>${value}</text>`;
    const numbers = new Map(wordsOf(puzzle).map((word) => [word.cells[0], word.number]));
    detail += (puzzle.circled ?? []).map((cell) => `<circle cx="${at(cell)[0] + 0.5}" cy="${at(cell)[1] + 0.5}" r=".46" fill="none" stroke="#5d5a62" stroke-width=".04"/>`).join("");
    detail += [...numbers].map(([cell, number]) => text(cell, 0.08, 0.25, 0.24, number, 'font-family="monospace"')).join("");
    detail += entries.map((letter, cell) => (/^[A-Z]$/.test(letter) ? text(cell, 0.5, 0.78, 0.58, letter, 'font-family="Arial" font-weight="900" text-anchor="middle"') : "")).join("");
  }
  const shaded = entries && puzzle.shaded?.length ? `<path fill="#dcdcd6" d="${puzzle.shaded.map(box).join("")}"/>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path fill="#fffdf8" d="M0 0h${width}v${height}h-${width}z"/>${shaded}<path stroke="#1b1a1e" stroke-width=".04" d="${lines}"/><path fill="#1b1a1e" d="${black.map(box).join("")}"/>${detail}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
