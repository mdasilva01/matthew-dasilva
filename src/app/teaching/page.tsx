import { PageFrame } from "@/components/PageFrame";
import { teaching } from "@/lib/content";

export const metadata = { title: "Teaching · Matthew DaSilva" };

export default function TeachingPage() {
  return (
    <PageFrame href="/teaching">
      <h2 className="label section-label">Problem sets</h2>
      <p className="hand">Coming soon: problem sets I&apos;ve written, typeset and free to try.</p>
      <h2 className="label section-label">Where I&apos;ve taught</h2>
      <div className="entry-list">
        {teaching.map((item) => (
          <article key={item.place} className="card entry">
            <p className="label">{item.role}</p>
            <h3>{item.place}</h3>
            <p>{item.detail}</p>
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
