// Finds every legal way to lay out the title page's crossword and writes them,
// scored, to src/lib/layouts.json. Run it again (npm run layouts) if a word
// on the title page changes, or the grid or the photo and card change size.
//
// Legal: the name's two words cross; every page's word crosses another on a
// matching letter; no two words touch except where they cross; nothing goes
// under the photo and card. PROJECTS is always 1 Across, the first clue.
import { writeFileSync } from "node:fs";

// Two grids: a wide one, with the photo and card in its top right corner, and
// a narrow one for phones, with them below it. Same as SHAPES in content.ts.
const SHAPES = {
  wide: { rows: 14, cols: 17, underCard: (r, c) => c >= 11 && r <= 7 },
  narrow: { rows: 16, cols: 10, underCard: () => false },
};
let ROWS, COLS, underCard;
// Same order as gridWords in src/lib/content.ts.
const WORDS = ["PROJECTS", "RESUME", "DASILVA", "MATTHEW", "WRITING", "MUSIC", "PUZZLES", "TEACHING", "ABOUT"];
const NAME = ["DASILVA", "MATTHEW"];
const PAGES = WORDS.filter((w) => !NAME.includes(w));

// A placed word is [word, row, col, down (1) or across (0)].
const squares = ([w, r, c, d]) => [...w].map((_, i) => (d ? [r + i, c] : [r, c + i]));
const fits = (p) => squares(p).every(([r, c]) => r >= 0 && c >= 0 && r < ROWS && c < COLS && !underCard(r, c));
const id = (r, c) => (r + 1) * 100 + c + 1;

function lettersOf(placed) {
  const letters = new Map(), used = new Map();
  for (const p of placed) {
    squares(p).forEach(([r, c], i) => {
      const k = id(r, c);
      letters.set(k, p[0][i]);
      if (!used.has(k)) used.set(k, [0, 0]);
      used.get(k)[p[3]] = 1;
    });
  }
  return [letters, used];
}

function legal(letters, used, [w, r, c, d]) {
  const along = d ? 100 : 1, beside = d ? 1 : 100, start = id(r, c);
  if (letters.has(start - along) || letters.has(start + along * w.length)) return false;
  for (let i = 0; i < w.length; i++) {
    const k = start + i * along, there = letters.get(k);
    if (there ? there !== w[i] || used.get(k)[d] : letters.has(k - beside) || letters.has(k + beside)) return false;
  }
  return true;
}

const keyOf = (placed) => placed.map((p) => p.join("_")).sort().join("|");

/** Every way to add all the pages to this name, one word at a time. */
function complete(nameWords) {
  let states = new Map([["", nameWords]]);
  for (let step = 0; step < PAGES.length; step++) {
    const next = new Map();
    for (const placed of states.values()) {
      const [letters, used] = lettersOf(placed);
      for (const w of PAGES) {
        if (placed.some((p) => p[0] === w)) continue;
        for (const [k, letter] of letters) {
          const [across, down] = used.get(k);
          if (across && down) continue;
          const d = across ? 1 : 0, r = Math.floor(k / 100) - 1, c = (k % 100) - 1;
          for (let i = 0; i < w.length; i++) {
            if (w[i] !== letter) continue;
            const p = [w, d ? r - i : r, d ? c : c - i, d];
            if (fits(p) && legal(letters, used, p)) next.set(keyOf([...placed, p]), [...placed, p]);
          }
        }
      }
    }
    states = next;
  }
  return [...states.values()];
}

// The squares the words can use, and the middle of them.
let open, middle;
const mean = (list, i) => list.reduce((sum, x) => sum + x[i], 0) / list.length;

/** Higher is better: well crossed, spread over the grid, balanced. */
function score(placed) {
  const all = placed.flatMap(squares);
  const cells = [...new Map(all.map((s) => [id(...s), s])).values()];
  const crossings = all.length - cells.length;
  const offCentre = Math.hypot(mean(cells, 0) - middle[0], mean(cells, 1) - middle[1]);
  // How far the emptiest open square is from a letter, on average: big holes cost.
  const holes = open.reduce((sum, [r, c]) => sum + Math.min(...cells.map(([a, b]) => Math.max(Math.abs(a - r), Math.abs(b - c)))) ** 2, 0) / open.length;
  const down = placed.filter((p) => PAGES.includes(p[0]) && p[3]).length;
  return crossings * 0.5 - offCentre * 0.5 - holes * 0.5 - Math.abs(down - 3.5) * 0.25;
}

function find(shape) {
  ({ rows: ROWS, cols: COLS, underCard } = SHAPES[shape]);
  open = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!underCard(r, c)) open.push([r, c]);
  middle = [mean(open, 0), mean(open, 1)];

  const layouts = [];
  for (const d of [0, 1]) for (const a of [1, 6]) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    // MATTHEW's A on one of DASILVA's, at (r, c).
    const nameWords = [["DASILVA", d ? r - a : r, d ? c : c - a, d], ["MATTHEW", d ? r : r - 1, d ? c - 1 : c, d ? 0 : 1]];
    if (nameWords.every(fits)) layouts.push(...complete(nameWords));
  }
  const found = layouts.length;
  /** Is PROJECTS 1 Across: no page's word starts before it in reading order? */
  const projectsFirst = (placed) => {
    const start = ([, r, c]) => r * COLS + c;
    const projects = placed.find((p) => p[0] === "PROJECTS");
    return !projects[3] && placed.every((p) => NAME.includes(p[0]) || start(p) >= start(projects));
  };
  // The clue panel has room for five clues in a column.
  const kept = layouts
    .filter(projectsFirst)
    .filter((placed) => { const down = placed.filter((p) => PAGES.includes(p[0]) && p[3]).length; return down >= 2 && down <= 5; })
    .map((placed) => ({ score: score(placed), at: WORDS.map((w) => { const [, r, c, d] = placed.find((p) => p[0] === w); return (r * COLS + c) * 2 + d; }) }))
    .sort((a, b) => b.score - a.score);
  // Leave out the lopsided quarter at the bottom.
  const best = kept.slice(0, Math.ceil(kept.length * 0.75));
  const nameSpots = new Set(best.map((l) => `${l.at[2]},${l.at[3]}`)).size;
  console.log(`${shape}: ${found} legal, ${kept.length} with PROJECTS first that fit the clue panel, ${best.length} kept, ${nameSpots} places for the name`);
  console.log(`  scores ${best[0].score.toFixed(2)} to ${best.at(-1).score.toFixed(2)}`);
  return `[\n${best.map((l) => JSON.stringify([+l.score.toFixed(2), ...l.at])).join(",\n")}\n]`;
}

writeFileSync(new URL("../src/lib/layouts.json", import.meta.url), `{"words":${JSON.stringify(WORDS)},\n"wide":${find("wide")},\n"narrow":${find("narrow")}}\n`);
