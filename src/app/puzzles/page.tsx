import Link from "next/link";
import { BoardPage, Note, strip } from "@/components/BoardPage";
import { OutLink } from "@/components/links";
import type { Block } from "@/components/PageBoard";
import { puzzlesCopy, quizzes } from "@/lib/content";
import { puzzlePicture } from "@/lib/puzzlePicture";
import { allPuzzles, type Puzzle } from "@/lib/puzzles";

export const metadata = { title: "Puzzles" };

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

/** The old JetPunk quizzes: a few favorites, and a link to the rest. */
const quizSheet: Block = {
  key: "quizzes",
  side: "right",
  rows: 6,
  isJoined: true,
  content: (
    <section className="paper">
      <p>{quizzes.intro}</p>
      <ul className="quiz-list">
        {quizzes.favorites.map(({ href, name, plays }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {name}&nbsp;↗
            </a>
            <span className="label">{plays}</span>
          </li>
        ))}
      </ul>
      <p className="paper-links">
        <OutLink {...quizzes.rest} />
      </p>
    </section>
  ),
};

export default function PuzzlesPage() {
  const intro: Block[] = puzzlesCopy.intro ? [{ key: "intro", side: "right", rows: 2, content: <Note>{puzzlesCopy.intro}</Note> }] : [];
  const blocks = shelves.flatMap(({ title, kind, side }) => {
    const list = allPuzzles.filter((puzzle) => puzzle.kind === kind);
    const soon: Block[] =
      list.length < 3 && puzzlesCopy.soon ? [{ key: `${kind}-soon`, side, rows: 5, cols: 4, isJoined: true, content: <Note isHand>{puzzlesCopy.soon}</Note> }] : [];
    return [strip(title, side), ...list.map((puzzle) => tile(puzzle, side)), ...soon];
  });
  return <BoardPage href="/puzzles" blocks={[...intro, ...blocks, strip(quizzes.title, "right"), quizSheet]} />;
}
