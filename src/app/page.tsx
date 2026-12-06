import Image from "next/image";
import { GraphAxes } from "@/components/GraphAxes";
import { TitleGrid } from "@/components/TitleGrid";
import { bio, interests, now, tagline } from "@/lib/content";

/**
 * The title page: one crossword holding the name and every page (its
 * answers open the pages), the taped-in photo and the tagline in the
 * grid's empty corners, the clues, then a short About.
 */
export default function TitlePage() {
  return (
    <main className="page title-page">
      <GraphAxes />
      <TitleGrid
        photo={
          <div className="title-photo taped photo-flip">
            <div className="photo-back" aria-hidden="true" />
            <div className="title-photo-image">
              <Image src="/portrait.jpg" alt="Matthew, smiling, in a black shirt and pink bow tie" width={600} height={750} priority sizes="190px" />
            </div>
            <p className="hand title-photo-note">↑ that&apos;s me</p>
          </div>
        }
        aside={
          <>
            <p className="title-tagline">{tagline}</p>
            <p className="hand">{now}</p>
          </>
        }
      />

      <section className="title-about" aria-labelledby="about-heading">
        <h2 id="about-heading" className="label section-label">
          About
        </h2>
        <div className="prose">
          {bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <h3 className="label section-label">Also into</h3>
          <p>{interests.join(" · ")}</p>
        </div>
      </section>
    </main>
  );
}
