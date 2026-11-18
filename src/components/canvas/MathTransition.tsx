"use client";

import { useCanvasLoop } from "@/lib/math/useCanvasLoop";
import { variations, safeEval, VARIATIONS_SCALE } from "@/lib/math/functions";
import { getTheme } from "@/lib/theme";

// Mostly ink, one variation picked out in the accent color (both from the
// theme's CSS variables).
const SAMPLES = 220;
const JITTER_PASSES = 3;

type Props = {
  /** t-units per second. 0.15 = a ~6.5s one-way sweep. */
  speed?: number;
  playing?: boolean;
  className?: string;
  /** false: sweeps 0->1 once and stops (for one-shot page transitions). */
  pingPong?: boolean;
  onDone?: () => void;
  /** With pingPong, run one forward-then-back cycle and stop instead of
   *  oscillating forever — see useCanvasLoop for details. */
  oneShotRoundTrip?: boolean;
};

/**
 * Plots src/lib/math/functions.ts's `variations` as curves that coincide at
 * t=0 and diverge/reconverge as t sweeps 0->1->0. Each curve is drawn as a
 * few jittered passes to read as a scratchy hand-drawn waveform rather than
 * a clean vector line. This is the "transition" half of the outline's
 * math-driven visual — edit functions.ts, not this file.
 */
export function MathTransition({
  speed = 0.15,
  playing = true,
  className,
  pingPong = true,
  onDone,
  oneShotRoundTrip = false,
}: Props) {
  const canvasRef = useCanvasLoop(
    ({ ctx, width, height, t }) => {
      const cx = width / 2;
      const cy = height / 2;
      const scale = Math.min(width, height) * 0.42;
      const jitterAmp = Math.min(width, height) * 0.004;

      const theme = getTheme();
      variations.forEach((fn, i) => {
        const color = i === variations.length - 1 ? theme.accent : theme.ink;
        for (let pass = 0; pass < JITTER_PASSES; pass++) {
          ctx.beginPath();
          for (let s = 0; s <= SAMPLES; s++) {
            const x = (s / SAMPLES) * 2 - 1; // [-1, 1]
            const y = safeEval(fn, x, t) / VARIATIONS_SCALE;
            const jx = (Math.random() - 0.5) * jitterAmp;
            const jy = (Math.random() - 0.5) * jitterAmp;
            const px = cx + x * scale + jx;
            const py = cy - y * scale + jy;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.32;
          ctx.lineWidth = 1;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
    },
    {
      speed,
      playing,
      pingPong,
      onDone,
      oneShotRoundTrip,
      trailColor: "rgba(236, 233, 223, 0.14)",
    }
  );

  return <canvas ref={canvasRef} className={className} />;
}
