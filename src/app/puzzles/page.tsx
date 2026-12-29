import Link from "next/link";
import { BoardPage, strip } from "@/components/BoardPage";
import type { Block } from "@/components/PageBoard";
import { puzzlesCopy } from "@/lib/content";
import { puzzlePicture } from "@/lib/puzzlePicture";
import { allPuzzles, type Puzzle } from "@/lib/puzzles";

export const metadata = { title: "Puzzles · Matthew DaSilva" };

const shelves: { title: string; kind: Puzzle["kind"]; side: Block["side"] }[] = [
  { title: "Crosswords", kind: "crossword", side: "left" },
  { title: "Minis", kind: "mini", side: "right" },
];

/** A puzzle, four squares by five: its grid in little, and its name. */
const tile = (puzzle: Puzzle, side: Block["side"]): Block => ({
  key: puzzle.slug,
  side,
  rows: 5,
  cols: 4,
  isJoined: true,
  content: (
    <Link href={`/puzzles/${puzzle.slug}`} prefetch className="paper puzzle-tile">
      <span className="puzzle-thumb" style={{ backgroundImage: puzzlePicture(puzzle) }} aria-hidden="true" />
      <span className="label">{puzzle.title}</span>
    </Link>
  ),
});

export default function PuzzlesPage() {
  const intro: Block[] = puzzlesCopy.intro ? [{ key: "intro", side: "right", rows: 2, content: <div className="paper is-centered"><p>{puzzlesCopy.intro}</p></div> }] : [];
  const blocks = shelves.flatMap(({ title, kind, side }) => {
    const list = allPuzzles.filter((puzzle) => puzzle.kind === kind);
    const soon: Block[] =
      list.length < 3 && puzzlesCopy.soon ? [{ key: `${kind}-soon`, side, rows: 5, cols: 4, isJoined: true, content: <div className="paper is-centered"><p className="hand">{puzzlesCopy.soon}</p></div> }] : [];
    return [strip(title, side), ...list.map((puzzle) => tile(puzzle, side)), ...soon];
  });
  return <BoardPage href="/puzzles" blocks={[...intro, ...blocks]} />;
}
