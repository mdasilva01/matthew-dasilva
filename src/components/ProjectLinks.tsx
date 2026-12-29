import Link from "next/link";
import { projectPageLink, type Project } from "@/lib/content";

/** A project's links, side by side. On its card, its own page comes first, and a link the circle already says ("Try it"), or that's only for its page, is left out. */
export function ProjectLinks({ project, isCard = false }: { project: Project; isCard?: boolean }) {
  return (
    <p className="project-links">
      {isCard && project.page && (
        <Link href={`/projects/${project.slug}`} prefetch className="label pen-underline">
          {projectPageLink} →
        </Link>
      )}
      {project.links?.filter((link) => !isCard || (link.label !== project.number && !link.isPageOnly)).map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="label pen-underline">
          {link.label} ↗
        </a>
      ))}
    </p>
  );
}
