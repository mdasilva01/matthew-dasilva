import Link from "next/link";
import type { ReactNode } from "react";
import { Squares } from "./Squares";
import { clueFor } from "@/lib/content";

/**
 * A page behind the title page's clue list: its heading is the clue (number,
 * direction, clue) and the answer filling in, so every page keeps the
 * crossword feel.
 */
export function PageFrame({ href, children }: { href: string; children: ReactNode }) {
  const clue = clueFor(href);
  return (
    <main className="page">
      <Link href="/" className="back-link">
        ← back to the title page
      </Link>
      <header className="page-heading">
        <p className="label">
          {clue.number} {clue.direction} · {clue.clue} ({clue.answer.length})
        </p>
        <h1>
          <Squares word={clue.answer} number={clue.number} size={52} delay={150} />
        </h1>
      </header>
      {children}
    </main>
  );
}
