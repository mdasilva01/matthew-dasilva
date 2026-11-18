import type { Project } from "@/lib/content";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="channel-flip rounded border border-line/40 p-5">
      <p className="label mb-2">{project.year}</p>
      <h3 className="font-display text-lg text-ink">{project.title}</h3>
      <p className="mt-2 text-sm text-ink-soft">{project.description}</p>
    </div>
  );
}
