import { BoardPage, Entry } from "@/components/BoardPage";
import { writing } from "@/lib/content";

export const metadata = { title: "Writing · Matthew DaSilva" };

export default function WritingPage() {
  return (
    <BoardPage
      href="/writing"
      blocks={writing.map((piece, index) => ({
        key: piece.title,
        side: index % 2 ? "right" : "left",
        rows: 3,
        content: (
          <Entry label={piece.status} title={piece.title}>
            <p>{piece.note}</p>
          </Entry>
        ),
      }))}
    />
  );
}
