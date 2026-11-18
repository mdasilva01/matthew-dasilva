"use client";

import { useEffect, useRef } from "react";
import { skills } from "@/lib/content";
import { useStaggeredReveal } from "@/lib/useStaggeredReveal";

const STAGGER = 150;

/** Reveals `skills` as a row of pills, one at a time, then calls `onDone` once. */
export function SkillsSection({ active, onDone }: { active: boolean; onDone?: () => void }) {
  const { visibleCount, done } = useStaggeredReveal(skills.length, active, STAGGER);
  const firedRef = useRef(false);

  useEffect(() => {
    if (done && !firedRef.current) {
      firedRef.current = true;
      onDone?.();
    }
  }, [done, onDone]);

  if (!active) return null;

  return (
    <section className="mt-16 w-full max-w-5xl">
      <p className="label mb-4">Skills</p>
      <ul className="flex flex-wrap gap-3">
        {skills.slice(0, visibleCount).map((skill) => (
          <li
            key={skill}
            className="channel-flip rounded-full border border-line/40 px-3 py-1 font-mono text-xs uppercase tracking-wider text-ink"
          >
            {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}
