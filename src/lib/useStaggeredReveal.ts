"use client";

import { useEffect, useState } from "react";

/**
 * Counts up from 0 to `count` on a staggered timer once `active` flips true
 * — shared by ProjectsSection/SkillsSection/InterestsSection so each reveals
 * its items one at a time with a "channel" cadence instead of all at once.
 */
export function useStaggeredReveal(
  count: number,
  active: boolean,
  stagger: number,
  initialDelay = 0
) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timers = Array.from({ length: count }, (_, i) =>
      setTimeout(() => setVisibleCount((c) => Math.max(c, i + 1)), initialDelay + i * stagger)
    );
    return () => timers.forEach(clearTimeout);
  }, [active, count, stagger, initialDelay]);

  return { visibleCount, done: visibleCount >= count };
}
