import { BoardPage } from "@/components/BoardPage";
import type { Block } from "@/components/PageBoard";
import { everywhere } from "@/lib/content";

const { title, note } = everywhere.missing;

export const metadata = { title };

/** For an address that isn't a page. */
export default function NotFound() {
  const missing: Block = {
    key: "missing",
    side: "left",
    rows: 3,
    content: (
      <div className="paper project-intro">
        <h1>{title}</h1>
        <p>{note}</p>
      </div>
    ),
  };
  return <BoardPage blocks={[missing]} />;
}
