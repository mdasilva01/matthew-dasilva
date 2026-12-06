import { PageFrame } from "@/components/PageFrame";
import { PenCircle } from "@/components/PenCircle";
import { Sketch } from "@/components/Sketch";
import { projects } from "@/lib/content";

export const metadata = { title: "Projects · Matthew DaSilva" };

export default function ProjectsPage() {
  return (
    <PageFrame href="/projects">
      <div className="project-grid">
        {projects.map((project, index) => (
          <article key={project.slug} className="card project-card">
            <Sketch kind={project.sketch} />
            <p className="label">{project.year || " "}</p>
            <h2>{project.title}</h2>
            <p>{project.hook}</p>
            <div className="tags">
              {project.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
            <p className="project-number">
              <PenCircle delay={500 + index * 180}>
                <strong>{project.number}</strong>
              </PenCircle>
              <span className="hand">{project.numberNote}</span>
            </p>
            {/* Always there, even empty, so numbers line up across a row. */}
            <p className="entry-link project-links">
              {project.links?.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="label pen-underline">
                  {link.label} ↗
                </a>
              ))}
            </p>
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
