import Link from "next/link";
import type { CSSProperties } from "react";
import { PageFrame } from "@/components/PageFrame";
import { allPuzzles, type Puzzle } from "@/lib/puzzles";

export const metadata = { title: "Puzzles · Matthew DaSilva" };

const shelves: { title: string; kind: Puzzle["kind"] }[] = [
  { title: "Crosswords", kind: "crossword" },
  { title: "Minis", kind: "mini" },
];

/** A tile's little picture: the grid's black and white squares. */
function Thumb({ puzzle }: { puzzle: Puzzle }) {
  const rows = puzzle.grid;
  return (
    <span className="puzzle-thumb" style={{ "--w": rows[0].length } as CSSProperties} aria-hidden="true">
      {rows.join("").split("").map((ch, i) => (
        <span key={i} className={ch === "." ? "is-black" : undefined} />
      ))}
    </span>
  );
}

export default function PuzzlesPage() {
  return (
    <PageFrame href="/puzzles">
      <p className="prose">Crosswords I&apos;ve made, to play right here. Progress saves in your browser.</p>
      {shelves.map((shelf) => {
        const list = allPuzzles.filter((puzzle) => puzzle.kind === shelf.kind);
        return (
          <section key={shelf.title}>
            <h2 className="label section-label">{shelf.title}</h2>
            <div className="puzzle-shelf">
              {list.map((puzzle) => (
                <Link key={puzzle.slug} href={`/puzzles/${puzzle.slug}`} className="card puzzle-tile is-link">
                  <Thumb puzzle={puzzle} />
                  <span className="label">{puzzle.title}</span>
                </Link>
              ))}
              {list.length < 3 && (
                <div className="card puzzle-tile is-soon">
                  <p className="hand">more soon</p>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </PageFrame>
  );
}
