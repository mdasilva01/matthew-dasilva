import { PageFrame } from "@/components/PageFrame";
import { puzzles } from "@/lib/content";

export const metadata = { title: "Puzzles · Matthew DaSilva" };

const shelves = [
  { title: "Crosswords", list: puzzles.crosswords },
  { title: "Minis", list: puzzles.minis },
  { title: "Groups", list: puzzles.groups },
];

export default function PuzzlesPage() {
  return (
    <PageFrame href="/puzzles">
      <p className="prose">Crosswords and word groups I&apos;ve made, to play right here.</p>
      {shelves.map((shelf) => (
        <section key={shelf.title}>
          <h2 className="label section-label">{shelf.title}</h2>
          <div className="puzzle-shelf">
            {shelf.list.map((puzzle) => (
              <div key={puzzle} className="card puzzle-tile">
                <div>
                  <p className="label">{puzzle}</p>
                  <p className="hand">soon</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </PageFrame>
  );
}
