/**
 * The title page's hover graphics (components/GraphAxes.tsx draws them).
 *
 * Every one is a trace along a curve on the page's axes, measured by p, a
 * distance along the curve in px. Each hover starts a new trace at p = 0:
 * while the hover lasts, its head moves along and it grows; after, it keeps
 * its length and slides on until it has left the page. So each trace is as
 * long as one hover lasted.
 */

import type { Graphic } from "./content";

export type Frame = {
  sq: number; // one graph-paper square, px
  ox: number; // the origin
  oy: number;
  left: number; // where traces start along x
  width: number; // the page
  height: number;
};

export type Trace = { graphic: Graphic; head: number; tail: number; growing: boolean };

type Curve = {
  /** The point at distance p along the curve. */
  at: (p: number) => [number, number];
  /** Whether a trace whose tail is at p has left the page for good. */
  gone: (p: number) => boolean;
  /** How far apart in p to draw points (finer where the curve speeds up). */
  step?: number;
};

// Curves are built once per layout (the exponential's arc-length table
// isn't free) and reused every frame.
const built = new WeakMap<Frame, Map<Graphic, Curve>>();

export function curveFor(graphic: Graphic, frame: Frame): Curve {
  let curves = built.get(frame);
  if (!curves) built.set(frame, (curves = new Map()));
  let curve = curves.get(graphic);
  if (!curve) curves.set(graphic, (curve = buildCurve(graphic, frame)));
  return curve;
}

function buildCurve(graphic: Graphic, frame: Frame): Curve {
  const { sq, ox, oy, left, width, height } = frame;
  const pastRight = (x: number) => x > width + sq;

  switch (graphic) {
    // y = sin x through the origin: two squares high, eight long.
    case "sine": {
      const at = (p: number): [number, number] => {
        const x = left + p;
        return [x, oy - 2 * sq * Math.sin((2 * Math.PI * (x - ox)) / (8 * sq))];
      };
      return { at, gone: (p) => pastRight(left + p) };
    }

    // y = eˣ, one unit two squares: flat along the axis on the left, through
    // (0, 1), then rocketing up off the top. p is arc length (from a table),
    // so the pen moves at the same speed on the flat and on the climb.
    case "exponential": {
      const unit = 2 * sq;
      const yOf = (x: number) => oy - unit * Math.exp((x - ox) / unit);
      // Arc length at each px of x, from the left edge to where it leaves
      // the top of the page.
      const lengths = [0];
      for (let x = left + 1; yOf(x - 1) > -sq && x < width + sq; x++) {
        lengths.push(lengths[lengths.length - 1] + Math.hypot(1, yOf(x) - yOf(x - 1)));
      }
      const total = lengths[lengths.length - 1];
      const at = (p: number): [number, number] => {
        if (p >= total) return [left + lengths.length - 1, yOf(left + lengths.length - 1)];
        let lo = 0;
        let hi = lengths.length - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (lengths[mid] <= p) lo = mid;
          else hi = mid;
        }
        const x = left + lo + (p - lengths[lo]) / (lengths[hi] - lengths[lo] || 1);
        return [x, yOf(x)];
      };
      return { at, gone: (p) => p >= total };
    }

    // The cam's figure-eight (a 1:2 Lissajous curve), drifting right as it
    // traces, so the eights chain across the page. It traces quickly (more
    // of the curve per px of p), so the pen whips up and down.
    case "eight": {
      const a = 2.5 * sq; // half the width of an eight
      const tall = 0.8 * a; // half its height
      const drift = 0.6 * sq; // px right per radian: small, so each loop stays an ∞
      const perRadian = a * 0.6; // px of p per radian
      const at = (p: number): [number, number] => {
        const t = p / perRadian;
        return [left + a + drift * t - a * Math.cos(t), oy - tall * Math.sin(2 * t)];
      };
      return { at, gone: (p) => pastRight(at(p)[0] - a) };
    }

    // Cursive loops: a looped (prolate) cycloid rolling along the x-axis.
    case "loops": {
      const roll = 0.5 * sq; // px the baseline advances per radian
      const loop = 1.2 * sq; // loop radius
      const perRadian = loop * 1.1;
      const at = (p: number): [number, number] => {
        const t = p / perRadian;
        return [left + roll * t - loop * Math.sin(t), oy - loop * Math.cos(t)];
      };
      return { at, gone: (p) => pastRight(at(p)[0] - loop) };
    }

    // y = x², vertex at the origin: in from the top left, down through the
    // origin, and out the top right.
    case "parabola": {
      const k = 1 / (18 * sq); // two squares up at six squares out
      const reach = Math.sqrt(oy / k); // where it crosses the top of the page
      const start = Math.max(left, ox - reach);
      const at = (p: number): [number, number] => {
        const x = start + p;
        return [x, oy - k * (x - ox) ** 2];
      };
      return { at, gone: (p) => start + p > Math.min(width + sq, ox + reach) };
    }

    // A staircase climbing to the right: half a square up every two along.
    case "stairs": {
      const at = (p: number): [number, number] => {
        const x = left + p;
        return [x, oy - Math.floor((x - ox) / (2 * sq)) * 0.5 * sq];
      };
      return { at, gone: (p) => pastRight(left + p) };
    }

    // A swirl out of the origin: a logarithmic spiral turning at a steady
    // pace, so it widens faster and faster and is off the page within a few
    // seconds. p sets the angle (40 px of p per radian).
    case "swirl": {
      const start = 6; // px from the origin
      const widen = 0.25; // r grows by e^0.25 per radian
      const far = Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy)) + sq;
      const angle = (p: number) => p / 40;
      const at = (p: number): [number, number] => {
        const theta = angle(p);
        const r = start * Math.exp(widen * theta);
        return [ox + r * Math.cos(theta), oy - r * Math.sin(theta)];
      };
      return { at, gone: (p) => start * Math.exp(widen * angle(p)) > far, step: 0.5 };
    }
  }
}

const STEP = 2; // px between points along a curve

/** SVG for one trace, as it is now. */
export function traceMarkup(trace: Trace, frame: Frame): string {
  const { head, tail } = trace;
  if (head <= tail) return "";

  const { at, step = STEP } = curveFor(trace.graphic, frame);
  const point = (p: number) => {
    const [x, y] = at(p);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let d = `M${point(tail)}`;
  for (let p = Math.ceil(tail / step) * step; p < head; p += step) d += ` L${point(p)}`;
  d += ` L${point(head)}`;
  return `<path class="fx-pen" d="${d}"/>`;
}
