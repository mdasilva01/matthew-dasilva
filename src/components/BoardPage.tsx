import { connection } from "next/server";
import type { ReactNode } from "react";
import { CrosswordNoscript } from "./CrosswordNoscript";
import { PenCurves } from "./PenCurves";
import { PageBoard, type Block } from "./PageBoard";
import { newPatterns } from "@/lib/pattern";

/** Every page but the title page: its blocks of paper, on the crossword you came from. */
export async function BoardPage(props: { href: string; blocks: Block[]; back?: { href: string; label: string } }) {
  await connection();
  return (
    <main className="page title-page is-inner">
      <CrosswordNoscript />
      <PenCurves />
      <PageBoard patterns={newPatterns()} {...props} />
    </main>
  );
}

/** A section's name, on a strip one square high above its blocks. */
export function strip(title: string, side: Block["side"], isJoined = false): Block {
  return { key: title, side, rows: 1, isJoined, content: <h2 className="paper-strip grid-letters">{title}</h2> };
}

/** One thing on a sheet of paper: a small label, its name, a line about it. */
export function Entry({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <article className="paper">
      <p className="label">{label}</p>
      <h3>{title}</h3>
      {children}
    </article>
  );
}
