"use client";

import { useState } from "react";
import { MathBorder } from "@/components/canvas/MathBorder";
import { MathTransition } from "@/components/canvas/MathTransition";

export default function LabPage() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(0.15);

  return (
    <main className="relative z-10 flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-3xl">
        <p className="label">Transitions Lab</p>
        <h1 className="mt-2 text-4xl font-semibold italic">
          Border &amp; transition playground
        </h1>
        <p className="mt-4 max-w-xl font-body text-ink-soft">
          Edit{" "}
          <code className="font-mono text-sm">src/lib/math/functions.ts</code>{" "}
          and this reloads live — nothing here needs to change.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="label rounded-full border border-line px-4 py-2 hover:border-rust hover:text-rust"
          >
            {playing ? "Pause" : "Play"}
          </button>
          <label className="label flex items-center gap-3">
            speed
            <input
              type="range"
              min={0.02}
              max={0.6}
              step={0.01}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
            <span className="font-mono">{speed.toFixed(2)}</span>
          </label>
        </div>

        <div className="relative mt-10 aspect-video w-full bg-paper-raised">
          <MathBorder className="absolute inset-0 h-full w-full" speed={0.05} />
          <MathTransition
            className="absolute inset-0 h-full w-full"
            speed={speed}
            playing={playing}
          />
        </div>
      </div>
    </main>
  );
}
