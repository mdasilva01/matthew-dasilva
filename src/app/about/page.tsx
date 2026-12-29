import { BoardPage, strip } from "@/components/BoardPage";
import { SignalFigure } from "@/components/figures/SignalFigure";
import { aboutLead, bio, interests } from "@/lib/content";

export const metadata = { title: "About" };

export default function AboutPage() {
  const about = (
    <div className="paper">
      {aboutLead && <p className="paper-lead">{aboutLead}</p>}
      {bio.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
  const also = (
    <ul className="paper">
      {interests.map((interest) => (
        <li key={interest}>{interest}</li>
      ))}
    </ul>
  );
  return (
    <BoardPage
      href="/about"
      blocks={[
        { key: "about", side: "left", rows: 5, content: about },
        ...(interests.length > 0 ? [strip("Also into", "right"), { key: "also", side: "right" as const, rows: 3, isJoined: true, content: also }] : []),
        { key: "signal", side: "left", rows: 5, cols: 17, content: <SignalFigure /> },
      ]}
    />
  );
}
