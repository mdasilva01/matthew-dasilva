"use client";

import { useCanvasLoop } from "@/lib/math/useCanvasLoop";
import { border, safeEval, BORDER_SCALE } from "@/lib/math/functions";
import { getTheme } from "@/lib/theme";

const SAMPLES_PER_EDGE = 200;

type Props = {
  /** t-units per second for the ambient wobble. */
  speed?: number;
  /** Distance the frame sits in from the canvas edge, in px. */
  inset?: number;
  /** How far border(x,t) can push the line off its resting inset, in px. */
  amplitude?: number;
  /** Defaults to the theme's --bezel color. */
  color?: string;
  className?: string;
};

/**
 * Draws a continuously-animated decorative frame around the canvas using
 * src/lib/math/functions.ts's `border` (the log-composition of f and g per
 * the outline). All four edges are one single closed path, and each edge's
 * wobble tapers to exactly 0 at its endpoints (a sin(pi*u) window) — so every
 * corner sits at the plain rectangle corner regardless of what border(x,t)
 * returns, and the four edges always meet with no gap. Runs on an ambient
 * ping-pong loop rather than a one-shot transition — edit functions.ts, not
 * this file, to change the shape.
 */
export function MathBorder({
  speed = 10,
  inset = 10,
  amplitude = 20,
  color,
  className,
}: Props) {
  const canvasRef = useCanvasLoop(
    ({ ctx, width, height, t }) => {
      const l = inset;
      const r = width - inset;
      const top = inset;
      const bottom = height - inset;

      const corners: [number, number][] = [
        [l, top],
        [r, top],
        [r, bottom],
        [l, bottom],
      ];
      const normals: [number, number][] = [
        [0, -1], // top edge wobbles outward (up)
        [1, 0], // right edge wobbles outward (right)
        [0, 1], // bottom edge wobbles outward (down)
        [-1, 0], // left edge wobbles outward (left)
      ];

      ctx.beginPath();
      for (let edge = 0; edge < 4; edge++) {
        const from = corners[edge];
        const to = corners[(edge + 1) % 4];
        const normal = normals[edge];

        for (let s = 0; s <= SAMPLES_PER_EDGE; s++) {
          const u = s / SAMPLES_PER_EDGE; // 0..1 along this edge
          const x = u * 2 - 1; // [-1, 1] fed to border()
          const taper = Math.sin(Math.PI * u); // 0 at both ends, so corners always touch
          const wobble = (safeEval(border, x, t) / BORDER_SCALE) * amplitude * taper;
          const px = from[0] + (to[0] - from[0]) * u + normal[0] * wobble;
          const py = from[1] + (to[1] - from[1]) * u + normal[1] * wobble;
          if (edge === 0 && s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      ctx.strokeStyle = color ?? getTheme().bezel;
      ctx.lineWidth = 30;
      ctx.lineJoin = "round";
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    },
    { speed }
  );

  return <canvas ref={canvasRef} className={className} />;
}
