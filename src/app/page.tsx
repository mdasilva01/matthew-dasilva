import Image from "next/image";
import Link from "next/link";
import { GraphAxes } from "@/components/GraphAxes";
import { NameCrossword } from "@/components/NameCrossword";
import { Squares } from "@/components/Squares";
import { clues, now, tagline } from "@/lib/content";

/**
 * The title page: the name as a crossword, a taped-in photo, one line, and
 * a clue list whose answers are the pages behind it (docs/home-page.md).
 */
export default function TitlePage() {
  const across = clues.filter((clue) => clue.direction === "Across");
  const down = clues.filter((clue) => clue.direction === "Down");

  return (
    <main className="page title-page">
      <GraphAxes />
      <section className="title-top">
        <NameCrossword
          corner={
            <div className="title-photo taped photo-flip">
              <div className="photo-back" aria-hidden="true" />
              <div className="title-photo-image">
                <Image src="/photo.jpg" alt="Matthew, smiling, with a pigeon on one shoulder" width={600} height={750} priority sizes="210px" />
              </div>
              <p className="hand title-photo-note">← that&apos;s me</p>
            </div>
          }
        />
      </section>

      <section className="title-intro">
        <p className="title-tagline">{tagline}</p>
        <p className="hand">{now}</p>
      </section>

      <nav className="clue-index" aria-label="Pages">
        {[
          ["Across", across],
          ["Down", down],
        ].map(([direction, list]) => (
          <div key={direction as string} className="clue-column">
            <h2 className="label clue-direction">{direction as string}</h2>
            <ol>
              {(list as typeof clues).map((clue) => (
                <li key={clue.href}>
                  {/* Hovering a clue draws its graphic on the page's axes (GraphAxes). */}
                  <Link href={clue.href} className="clue-link" data-graphic={clue.graphic}>
                    <span className="clue-text">
                      <span className="clue-number">{clue.number}</span> {clue.clue} <span className="clue-count">({clue.answer.length})</span>
                    </span>
                    <Squares word={clue.answer} size={26} flip={false} label={`${clue.answer.toLowerCase()} page`} />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </nav>
    </main>
  );
}
