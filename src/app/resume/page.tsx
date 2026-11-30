import { PageFrame } from "@/components/PageFrame";
import { contact } from "@/lib/content";

export const metadata = { title: "Resume · Matthew DaSilva" };

export default function ResumePage() {
  const pdf = contact.find((item) => item.label.startsWith("Resume"));
  return (
    <PageFrame href="/resume">
      <p className="prose">The one-page version, readable here, with the PDF to download.</p>
      <p className="resume-download">
        <a href={pdf?.href ?? "#"} className="label pen-underline">
          Download the PDF ↓
        </a>
      </p>
      <p className="hand">The web version goes here: education, experience, projects, skills.</p>
    </PageFrame>
  );
}
