import { BoardPage, Entry, Note } from "@/components/BoardPage";
import type { Block } from "@/components/PageBoard";
import { writing, writingSoon } from "@/lib/content";

export const metadata = { title: "Writing" };

export default function WritingPage() {
  const soon: Block = { key: "soon", side: "left", rows: 2, content: <Note isHand>{writingSoon}</Note> };
  const pieces = writing.map((piece, index): Block => ({
    key: piece.title,
    side: index % 2 ? "right" : "left",
    rows: 3,
    content: (
      <Entry label={piece.status} title={piece.title}>
        <p>{piece.note}</p>
      </Entry>
    ),
  }));
  return <BoardPage href="/writing" blocks={pieces.length ? pieces : [soon]} />;
}
