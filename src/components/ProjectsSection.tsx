"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/lib/content";
import { useStaggeredReveal } from "@/lib/useStaggeredReveal";
import { ProjectCard } from "@/components/ProjectCard";

// Give the hero row's own glitch/static entrance a moment to read before the
// channel starts flipping through projects.
const INITIAL_DELAY = 900;
const STAGGER = 500;

/**
 * Reveals `projects` one at a time (each via ProjectCard's `.channel-flip`
 * mount animation) once `active` flips true, then calls `onDone` once.
 */
export function ProjectsSection({ active, onDone }: { active: boolean; onDone?: () => void }) {
  const { visibleCount, done } = useStaggeredReveal(projects.length, active, STAGGER, INITIAL_DELAY);
  const firedRef = useRef(false);

  useEffect(() => {
    if (done && !firedRef.current) {
      firedRef.current = true;
      onDone?.();
    }
  }, [done, onDone]);

  if (!active) return null;

  return (
    <section className="mt-20 w-full max-w-5xl">
      <p className="label mb-4">Projects</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.slice(0, visibleCount).map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  );
}
