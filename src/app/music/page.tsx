import { PageFrame } from "@/components/PageFrame";
import { music } from "@/lib/content";

export const metadata = { title: "Music · Matthew DaSilva" };

export default function MusicPage() {
  return (
    <PageFrame href="/music">
      <p className="prose">{music.intro}</p>
      <h2 className="label section-label">Credits</h2>
      <div className="entry-list">
        {music.pieces.map((piece) => (
          <article key={piece.title} className="card entry">
            <p className="label">
              {piece.role}
              {piece.year && ` · ${piece.year}`}
            </p>
            <h3>{piece.title}</h3>
            <p className="hand">{piece.note}</p>
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
