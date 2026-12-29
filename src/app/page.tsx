import Image from "next/image";
import { CrosswordNoscript } from "@/components/CrosswordNoscript";
import { PenCurves } from "@/components/PenCurves";
import { TitleGrid } from "@/components/TitleGrid";
import { now, photoAlt, summary, tagline } from "@/lib/content";

/**
 * The title page: a page-wide crossword with the name already filled in. The
 * photo, the card and the clues turn up block by block, and each page's word
 * when its clue is pointed at (TitleGrid). Every load gets
 * its own crossword (layout.tsx).
 */
export default function TitlePage() {
  return (
    <main className="page title-page">
      <CrosswordNoscript />
      <PenCurves />
      <TitleGrid
        photo={<Image src="/portrait.jpg" alt={photoAlt} width={600} height={750} priority sizes="240px" />}
        aside={
          <div className="xw-aside">
            {tagline && <p className="title-tagline">{tagline}</p>}
            {summary.length > 0 && (
              <ul className="title-summary">
                {summary.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            {now && <p className="hand">{now}</p>}
          </div>
        }
      />
    </main>
  );
}
