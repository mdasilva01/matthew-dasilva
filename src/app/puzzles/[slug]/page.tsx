import Link from "next/link";
import { notFound } from "next/navigation";
import { CrosswordPlayer } from "@/components/CrosswordPlayer";
import { allPuzzles, puzzleBySlug } from "@/lib/puzzles";

export function generateStaticParams() {
  return allPuzzles.map((puzzle) => ({ slug: puzzle.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const puzzle = puzzleBySlug((await params).slug);
  return { title: `${puzzle?.title ?? "Puzzle"} · Matthew DaSilva` };
}

export default async function PuzzlePage({ params }: { params: Promise<{ slug: string }> }) {
  const puzzle = puzzleBySlug((await params).slug);
  if (!puzzle) notFound();
  const kind = puzzle.kind === "mini" ? "Mini" : "Crossword";
  return (
    <main className="page puzzle-page">
      <Link href="/puzzles" className="back-link">
        ← all puzzles
      </Link>
      <header className="puzzle-heading">
        <p className="label">
          {kind}
          {puzzle.author && ` · by ${puzzle.author}`}
        </p>
        <h1>{puzzle.title}</h1>
        {puzzle.note && <p className="hand">{puzzle.note}</p>}
      </header>
      <CrosswordPlayer puzzle={puzzle} />
    </main>
  );
}
