import { notFound } from "next/navigation";
import { BoardPage } from "@/components/BoardPage";
import { CrosswordPlayer } from "@/components/CrosswordPlayer";
import { PlayerCopy } from "@/components/PlayerCopy";
import { everywhere, puzzlesCopy } from "@/lib/content";
import { puzzleBySlug } from "@/lib/puzzles";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const puzzle = puzzleBySlug((await params).slug);
  return { title: `${puzzle?.title ?? "Puzzle"} · Matthew DaSilva` };
}

export default async function PuzzlePage({ params }: { params: Promise<{ slug: string }> }) {
  const puzzle = puzzleBySlug((await params).slug);
  if (!puzzle) notFound();
  // The puzzle file says whether it was published; copy.html says how that reads.
  const credit = puzzle.note && (puzzle.slug === "parallels" ? puzzlesCopy.creditParallels : puzzlesCopy.credit);
  const heading = (
    <header className="puzzle-heading">
      <p className="label">
        {puzzle.kind === "mini" ? "Mini" : "Crossword"}
        {puzzle.author && ` · by ${puzzle.author}`}
      </p>
      <h1>{puzzle.title}</h1>
      {credit && <p className="hand">{credit}</p>}
    </header>
  );
  return (
    <BoardPage
      href="/puzzles"
      back={{ href: "/puzzles", label: everywhere.backToPuzzles }}
      blocks={[
        {
          key: puzzle.slug,
          side: "left",
          rows: 12,
          cols: 17,
          // Taller than this; these are the squares in view.
          narrow: { rows: 20, cols: 8 },
          content: <CrosswordPlayer puzzle={puzzle} heading={heading} />,
          copy: <PlayerCopy puzzle={puzzle} heading={heading} />,
        },
      ]}
    />
  );
}
