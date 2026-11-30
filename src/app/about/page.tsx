import { PageFrame } from "@/components/PageFrame";
import { bio, interests } from "@/lib/content";

export const metadata = { title: "About · Matthew DaSilva" };

export default function AboutPage() {
  return (
    <PageFrame href="/about">
      <div className="title-top">
        <div className="prose">
          {bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <h2 className="label section-label">Also into</h2>
          <p>{interests.join(" · ")}</p>
        </div>
        <div className="title-photo taped" aria-label="Photo of Matthew (placeholder)">
          <div className="title-photo-image">
            <span className="label">a candid one</span>
          </div>
          <p className="hand title-photo-note">in the studio?</p>
        </div>
      </div>
    </PageFrame>
  );
}
