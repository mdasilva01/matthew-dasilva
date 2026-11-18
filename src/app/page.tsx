"use client";

import { useState } from "react";
import { TriangleField } from "@/components/canvas/TriangleField";
import { WaveField } from "@/components/canvas/WaveField";
import { ProjectsSection } from "@/components/ProjectsSection";
import { SkillsSection } from "@/components/SkillsSection";
import { InterestsSection } from "@/components/InterestsSection";
import { bio, tagline } from "@/lib/content";

/**
 * Home: a full-page field of flippable triangles behind a content card.
 * Clicking a triangle flips it; the name is etched into red tiles across the
 * top (see TriangleField), and the card starts just below it. Sections reveal one after another.
 */
export default function Home() {
  const [skillsActive, setSkillsActive] = useState(false);
  const [interestsActive, setInterestsActive] = useState(false);

  return (
    <>
      <WaveField />
      <TriangleField />
      <main
        className="relative z-10 flex flex-1 flex-col items-center px-6 pb-16"
        style={{ paddingTop: "calc(var(--name-bottom, 30vh) + 40px)" }}
      >
        <div
          data-no-flip
          className="after-intro w-full max-w-3xl rounded-xl bg-paper-raised/90 p-8 shadow-sm backdrop-blur-sm sm:p-12"
        >
          <p className="label">{tagline}</p>
          {/* The visible name is etched into the triangle tiles above. */}
          <h1 className="sr-only">Matthew DaSilva</h1>
          <p className="mt-3 max-w-xl text-lg">{bio}</p>
          <ProjectsSection active onDone={() => setSkillsActive(true)} />
          <SkillsSection active={skillsActive} onDone={() => setInterestsActive(true)} />
          <InterestsSection active={interestsActive} />
        </div>
      </main>
    </>
  );
}
