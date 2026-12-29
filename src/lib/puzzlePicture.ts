import type { Puzzle } from "./puzzles";
import { svgPicture } from "./svg";

/** A puzzle's empty grid as one background picture: its black squares and lines. */
export function puzzlePicture(puzzle: Puzzle): string {
  const [height, width] = [puzzle.grid.length, puzzle.grid[0].length];
  const black = [...puzzle.grid.join("")].map((ch, cell) => (ch === "." ? `M${cell % width} ${Math.floor(cell / width)}h1v1h-1z` : "")).join("");
  let lines = "";
  for (let r = 1; r < height; r++) lines += `M0 ${r}h${width}`;
  for (let c = 1; c < width; c++) lines += `M${c} 0v${height}`;
  return svgPicture(width, height, `<path fill="#fffdf8" d="M0 0h${width}v${height}h-${width}z"/><path stroke="#1b1a1e" stroke-width=".04" d="${lines}"/><path fill="#1b1a1e" d="${black}"/>`);
}
