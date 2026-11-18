"use client";

import { useEffect, useRef } from "react";
import { interests } from "@/lib/content";
import { useStaggeredReveal } from "@/lib/useStaggeredReveal";

const STAGGER = 150;

/**
 * Reveals `interests` as a row of pills, one at a time — the last section in
 * the cascade — then calls `onDone` once.
 */
export function InterestsSection({
  active,
  onDone,
}: {
  active: boolean;
  onDone?: () => void;
}) {
  const { visibleCount, done } = useStaggeredReveal(interests.length, active, STAGGER);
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
      <p className="label mb-4">Interests</p>
      <ul className="flex flex-wrap gap-3">
        {interests.slice(0, visibleCount).map((interest) => (
          <li
            key={interest}
            className="channel-flip rounded-full border border-line/40 px-3 py-1 font-mono text-xs uppercase tracking-wider text-ink"
          >
            {interest}
          </li>
        ))}
      </ul>
    </section>
  );
}
