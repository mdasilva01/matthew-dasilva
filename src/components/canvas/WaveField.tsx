"use client";

import { useEffect, useRef } from "react";
import { getTheme } from "@/lib/theme";

type Layer = {
  /** Resting height, as a fraction of the viewport. */
  base: number;
  /** Three stacked terms: sin, cos, and a slow sin·cos swell. */
  amp: [number, number, number];
  /** Spatial frequencies, radians per px. */
  k: [number, number, number];
  /** Temporal frequencies, radians per second (signs vary, so layers drift
   *  against each other). */
  w: [number, number, number];
  phase: [number, number, number];
  /** 0 = farthest back, 1 = frontmost. */
  z: number;
};

function rand(lo: number, hi: number) {
  return lo + Math.random() * (hi - lo);
}

function makeLayers(n: number): Layer[] {
  const out: Layer[] = [];
  for (let i = 0; i < n; i++) {
    const z = n === 1 ? 1 : i / (n - 1);
    // Farther layers: longer, slower, smaller waves.
    const scale = 0.4 + 0.6 * z;
    const sgn = () => (Math.random() < 0.5 ? -1 : 1);
    out.push({
      base: rand(-0.05, 1.05),
      amp: [rand(10, 50) * scale, rand(6, 30) * scale, rand(20, 70) * scale],
      k: [rand(0.002, 0.009), rand(0.004, 0.018), rand(0.0008, 0.003)],
      w: [rand(0.2, 0.7) * sgn() * scale, rand(0.3, 1.1) * sgn() * scale, rand(0.05, 0.25) * sgn()],
      phase: [rand(0, 6.283), rand(0, 6.283), rand(0, 6.283)],
      z,
    });
  }
  return out;
}

function parseHex(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * The deep background: many layers of oscillating sine and cosine waves,
 * each a sum of a sin term, a cos term and a slow sin·cos swell drifting at
 * its own speed and direction. Every layer is drawn at full strength; back
 * layers are thin and slow, front ones thicker and livelier. Colors blend
 * from --wave-a (back) to --wave-b (front) over --wave-bg: additively on a
 * dark backdrop so crossings glow, multiplied on a light one so they darken
 * like ink. Sits under TriangleField and shows through its clear tiles and
 * the name cut out of the red ones. Frozen under prefers-reduced-motion.
 */
export function WaveField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let layers: Layer[] = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Resizing clears the canvas; a frozen field has to redraw itself.
      if (still) requestAnimationFrame(draw);
    };

    const draw = (now: number) => {
      if (!still) raf = requestAnimationFrame(draw);
      const theme = getTheme();
      const n = Math.max(1, Math.round(theme.waveLayers || 90));
      if (layers.length !== n) layers = makeLayers(n);
      const a = parseHex(theme.waveA);
      const b = parseHex(theme.waveB);
      const t = still ? 0 : now / 1000;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = theme.waveBg;
      ctx.fillRect(0, 0, width, height);
      // Additive glow on a dark backdrop; on a light one, ink-like darkening.
      const [br, bg, bb] = parseHex(theme.waveBg);
      const lightBg = 0.299 * br + 0.587 * bg + 0.114 * bb > 128;
      ctx.globalCompositeOperation = lightBg ? "multiply" : "lighter";
      ctx.lineJoin = "round";

      const step = 8;
      for (const L of layers) {
        const mix = (i: number) => Math.round(a[i] + (b[i] - a[i]) * L.z);
        ctx.strokeStyle = `rgb(${mix(0)},${mix(1)},${mix(2)})`;
        ctx.lineWidth = 1 + 2.4 * L.z;
        const y0 = L.base * height;
        ctx.beginPath();
        for (let x = -step; x <= width + step; x += step) {
          const y =
            y0 +
            L.amp[0] * Math.sin(L.k[0] * x + L.w[0] * t + L.phase[0]) +
            L.amp[1] * Math.cos(L.k[1] * x + L.w[1] * t + L.phase[1]) +
            L.amp[2] *
              Math.sin(L.k[2] * x + L.w[2] * t + L.phase[2]) *
              Math.cos(L.k[2] * 0.7 * x - L.w[2] * 1.3 * t);
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };
    resize();
    window.addEventListener("resize", resize);
    if (!still) raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
