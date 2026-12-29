import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BoardPage } from "@/components/BoardPage";
import { CamFigure } from "@/components/figures/CamFigure";
import type { FigureProps } from "@/components/figures/Figure";
import { FoliageFigure } from "@/components/figures/FoliageFigure";
import { SubwayFigure } from "@/components/figures/SubwayFigure";
import { OutLink } from "@/components/links";
import type { Block } from "@/components/PageBoard";
import { ProjectLinks } from "@/components/ProjectLinks";
import { everywhere, projects, type ProjectPage, type ProjectSection } from "@/lib/content";

/** Each project's own figure, and how many rows each of its page's sheets takes. */
const layouts: Record<string, { figure: (props: FigureProps) => ReactNode; rows: { intro: number; problem: number; result: number; figure: number; built: number; next: number; storm?: number } }> = {
  cam: { figure: CamFigure, rows: { intro: 5, problem: 5, result: 11, figure: 9, built: 9, next: 5 } },
  foliage: { figure: FoliageFigure, rows: { intro: 5, problem: 5, result: 10, figure: 10, built: 9, next: 4 } },
  subway: { figure: SubwayFigure, rows: { intro: 6, problem: 6, result: 7, figure: 16, built: 13, next: 4, storm: 7 } },
};

const find = (slug: string) => projects.find((project) => project.slug === slug && project.page);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const project = find((await params).slug);
  return { title: project?.title ?? "Project", ...(project && { description: project.page!.lead }) };
}

/**
 * A project, in two minutes: what it is, the problem, a figure to play with,
 * what was built, the result, what's next. In that order on narrow screens.
 */
export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = find(slug);
  const layout = layouts[slug];
  if (!project?.page || !layout) notFound();
  const { page } = project;
  const { figure: Figure, rows } = layout;

  const blocks: Block[] = [
    {
      key: "intro",
      side: "left",
      rows: rows.intro,
      content: (
        <header className="paper project-intro">
          <p className="label">{project.year}</p>
          <h1>{project.title}</h1>
          <p className="paper-lead">{page.lead}</p>
          {page.madeWith && <p>{page.madeWith}</p>}
          <ProjectLinks project={project} />
        </header>
      ),
    },
    { key: "problem", side: "left", rows: rows.problem, content: <Section {...page.problem} link={page.paper} /> },
    { key: "figure", side: "right", rows: rows.figure, content: <Figure {...page.figure} />, ...(slug === "subway" && { copy: <Figure {...page.figure} isCopy /> }) },
    { key: "built", side: "right", rows: rows.built, content: <Section {...page.built} isNumbered /> },
    { key: "result", side: "left", rows: rows.result, content: <Result page={page} />, copy: <Result page={page} isCopy /> },
    ...(page.storm && rows.storm ? [{ key: "storm", side: "left" as const, rows: rows.storm, content: <Section {...page.storm} /> }] : []),
    { key: "next", side: "right", rows: rows.next, content: <Section {...page.next} isList /> },
  ];
  return <BoardPage href="/projects" back={{ href: "/projects", label: everywhere.backToProjects }} blocks={blocks} />;
}

function Section({ title, lines, link, isNumbered = false, isList = false }: ProjectSection & { link?: ProjectPage["paper"]; isNumbered?: boolean; isList?: boolean }) {
  const List = isNumbered ? "ol" : "ul";
  return (
    <section className="paper">
      <h2>{title}</h2>
      {isNumbered || isList ? (
        <List className={`project-list${isNumbered ? " is-numbered" : ""}`}>
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </List>
      ) : (
        lines.map((line) => <p key={line}>{line}</p>)
      )}
      {link && (
        <p className="paper-links">
          <OutLink {...link} />
        </p>
      )}
    </section>
  );
}

/** `isCopy`: for the squares that turn, with the video's first picture where it goes. */
function Result({ page, isCopy = false }: { page: ProjectPage; isCopy?: boolean }) {
  const { result, video, picture } = page;
  return (
    <section className="paper">
      <h2>{result.title}</h2>
      {result.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {video &&
        (isCopy ? (
          <div className="project-video" style={{ backgroundImage: `url(${video.poster})` }} />
        ) : (
          <video className="project-video" src={video.src} poster={video.poster} aria-label={video.alt} controls loop muted playsInline preload="none" />
        ))}
      {picture && <div className="project-video" role="img" aria-label={picture.alt} style={{ backgroundImage: `url(${picture.src})` }} />}
    </section>
  );
}
