import Image from "next/image";
import { connection } from "next/server";
import { CrosswordNoscript } from "@/components/CrosswordNoscript";
import { PenCurves } from "@/components/PenCurves";
import { TitleGrid } from "@/components/TitleGrid";
import { now, photoAlt, summary, tagline } from "@/lib/content";
import { newPatterns } from "@/lib/pattern";

/**
 * The title page: a page-wide crossword with the name already filled in. The
 * photo, the card and the clues turn up block by block, and each page's word
 * when its clue is pointed at (TitleGrid). Made on the server for each visit, so that
 * every load gets its own crossword.
 */
export default async function TitlePage() {
  await connection();
  return (
    <main className="page title-page">
      <CrosswordNoscript />
      <PenCurves />
      <TitleGrid
        patterns={newPatterns()}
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
