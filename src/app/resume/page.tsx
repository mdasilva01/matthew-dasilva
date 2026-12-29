import { BoardPage } from "@/components/BoardPage";
import { resume } from "@/lib/content";

export const metadata = { title: "Resume · Matthew DaSilva" };

export default function ResumePage() {
  const content = (
    <div className="paper">
      {resume.intro && <p>{resume.intro}</p>}
      {resume.pdf !== "#" && (
        <p className="paper-links">
          <a href={resume.pdf} className="label pen-underline">
            Download the PDF ↓
          </a>
        </p>
      )}
      {resume.placeholder && <p className="hand">{resume.placeholder}</p>}
    </div>
  );
  return <BoardPage href="/resume" blocks={[{ key: "resume", side: "left", rows: 2, content }]} />;
}
