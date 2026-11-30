import { PageFrame } from "@/components/PageFrame";
import { writing } from "@/lib/content";

export const metadata = { title: "Writing · Matthew DaSilva" };

export default function WritingPage() {
  return (
    <PageFrame href="/writing">
      <div className="entry-list">
        {writing.map((piece) => (
          <article key={piece.title} className="card entry">
            <p className="label">{piece.status}</p>
            <h3>{piece.title}</h3>
            <p>{piece.note}</p>
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
