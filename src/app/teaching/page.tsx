import { BoardPage, Entry, strip } from "@/components/BoardPage";
import type { Block } from "@/components/PageBoard";
import { problemSets, teaching } from "@/lib/content";

export const metadata = { title: "Teaching · Matthew DaSilva" };

export default function TeachingPage() {
  const sets: Block[] = problemSets
    ? [strip("Problem sets", "right"), { key: "sets", side: "right", rows: 2, isJoined: true, content: <div className="paper is-centered"><p className="hand">{problemSets}</p></div> }]
    : [];
  const taught: Block[] = teaching.map((item) => ({
    key: item.place,
    side: "left",
    rows: 3,
    isJoined: true,
    content: (
      <Entry label={item.role} title={item.place}>
        <p>{item.detail}</p>
      </Entry>
    ),
  }));
  return <BoardPage href="/teaching" blocks={[...sets, strip("Where I've taught", "left"), ...taught]} />;
}
