import Link from "next/link";
import { BoardPage } from "@/components/BoardPage";
import { PenCircle } from "@/components/PenCircle";
import { ProjectLinks } from "@/components/ProjectLinks";
import { Sketch } from "@/components/Sketch";
import { projects, type Project } from "@/lib/content";

export const metadata = { title: "Projects · Matthew DaSilva" };

/** Four cards, eight squares by ten. */
export default function ProjectsPage() {
  return (
    <BoardPage
      href="/projects"
      blocks={projects.map((project, index) => ({ key: project.slug, side: index % 2 ? "right" : "left", rows: 10, content: <ProjectCard project={project} delay={1300 + index * 180} /> }))}
    />
  );
}

function ProjectCard({ project, delay }: { project: Project; delay: number }) {
  return (
    <article className="paper project-card">
      {project.image ? (
        <div className="sketch card-image" aria-hidden="true" style={{ backgroundImage: `url(${project.image.src})`, backgroundPosition: project.image.position }} />
      ) : (
        <Sketch kind={project.sketch} />
      )}
      <p className="label">{project.year}</p>
      <h2>{project.page ? <Link href={`/projects/${project.slug}`} prefetch>{project.title}</Link> : project.title}</h2>
      <p>{project.hook}</p>
      <div className="tags">
        {project.tags.map((tag) => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
      </div>
      <p className="project-number">
        <a href={project.numberHref} target="_blank" rel="noopener noreferrer">
          <PenCircle delay={delay}>
            <strong>{project.number}</strong>
          </PenCircle>
        </a>
        <span className="hand">{project.numberNote}</span>
      </p>
      {/* Always there, even empty, so numbers line up across a row. */}
      <ProjectLinks project={project} isCard />
    </article>
  );
}
