/**
 * The title page's hover graphics (components/GraphAxes.tsx draws them).
 *
 * Every one is a trace along a curve on the page's axes, measured by p, the
 * true distance along the curve in px (each curve is laid out once as a
 * table of points and their running length). Each hover starts a new trace
 * at p = 0: while the hover lasts, its head moves along and it grows; after,
 * head and tail move at the same speed, so it keeps its length all the way
 * until it has left the page. So each trace is as long as one hover lasted.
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

export type Trace = { graphic: Graphic; head: number; tail: number; growing: boolean; age: number };

export type Curve = {
  /** The point p px along the curve. */
  at: (p: number) => [number, number];
  /** The curve's length on the page: a trace whose tail passes it is gone. */
  length: number;
  /** Speed along the curve, px per second, for a trace this old (s). */
  speed: (age: number) => number;
};

const SPEED = 170; // px per second along a curve

type Point = [number, number];

/**
 * A curve from a raw parametrization: points at u = from, from + du, ...
 * while `keep(point)` holds, with their running length, so `at(p)` finds
 * the point p px along it (between two table points, in a straight line).
 */
function tabulate(raw: (u: number) => Point, from: number, du: number, keep: (point: Point) => boolean, speed: Curve["speed"] = () => SPEED): Curve {
  const points: Point[] = [raw(from)];
  const lengths = [0];
  for (let u = from + du; points.length < 20000; u += du) {
    const point = raw(u);
    const last = points[points.length - 1];
    points.push(point);
    lengths.push(lengths[lengths.length - 1] + Math.hypot(point[0] - last[0], point[1] - last[1]));
    if (!keep(point)) break;
  }
  const length = lengths[lengths.length - 1];
  const at = (p: number): Point => {
    if (p <= 0) return points[0];
    if (p >= length) return points[points.length - 1];
    let lo = 0;
    let hi = lengths.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (lengths[mid] <= p) lo = mid;
      else hi = mid;
    }
    const f = (p - lengths[lo]) / (lengths[hi] - lengths[lo] || 1);
    return [points[lo][0] + f * (points[hi][0] - points[lo][0]), points[lo][1] + f * (points[hi][1] - points[lo][1])];
  };
  return { at, length, speed };
}

// Curves are built once per layout and reused every frame.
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
  const onPageX = ([x]: Point) => x <= width + sq;

  switch (graphic) {
    // y = sin x through the origin: two squares high, eight long.
    case "sine":
      return tabulate((x) => [x, oy - 2 * sq * Math.sin((2 * Math.PI * (x - ox)) / (8 * sq))], left, 1, onPageX);

    // The cam's figure-eight (a 1:2 Lissajous curve), drifting right as it
    // traces, so sideways ∞s chain across the page. Traced fast, so the pen
    // whips up and down.
    case "eight": {
      const a = 4 * sq; // half the width of an eight: wide
      const tall = 2 * sq; // half its height
      const drift = 0.95 * sq; // px right per radian: small next to a, so each loop stays an ∞
      return tabulate(
        (t) => [left + a + drift * t - a * Math.cos(t), oy - tall * Math.sin(2 * t)],
        0,
        0.01,
        ([x]) => x - 2 * a <= width + sq,
        () => SPEED * 2.6
      );
    }

    // y = eˣ, one unit two squares: flat along the axis on the left, through
    // (0, 1), then rocketing up off the top.
    case "exponential": {
      const unit = 2 * sq;
      return tabulate((x) => [x, oy - unit * Math.exp((x - ox) / unit)], left, 0.5, ([x, y]) => y >= -sq && x <= width + sq);
    }

    // Cursive loops: a looped (prolate) cycloid rolling along the x-axis.
    case "loops": {
      const roll = 0.5 * sq; // px the baseline advances per radian
      const loop = 1.2 * sq; // loop radius
      // Written quickly: loops make a long path for the ground they cover.
      return tabulate((t) => [left + roll * t - loop * Math.sin(t), oy - loop * Math.cos(t)], 0, 0.02, ([x]) => x - 2 * loop <= width + sq, () => SPEED * 1.8);
    }

    // y = x², vertex at the origin: in from the top left, down through the
    // origin, and out the top right.
    case "parabola": {
      const k = 1 / (18 * sq); // two squares up at six squares out
      const reach = Math.sqrt((oy + sq) / k); // just past the top of the page
      return tabulate((x) => [x, oy - k * (x - ox) ** 2], Math.max(left, ox - reach), 0.5, ([x]) => x <= Math.min(width + sq, ox + reach));
    }

    // A staircase climbing to the right: half a square up every two along.
    case "stairs": {
      const run = 2 * sq;
      const rise = 0.5 * sq;
      return tabulate((x) => [x, oy - Math.floor((x - ox) / run) * rise], left, 1, onPageX);
    }

    // A swirl out of the origin: a logarithmic spiral, widening by e^0.25 a
    // radian. Its outer turns are long, so it speeds up the longer it runs
    // (head and tail alike, so the length holds) and is off the page within
    // a few seconds.
    case "swirl": {
      const start = 6; // px from the origin
      const widen = 0.25;
      const far = Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy)) + sq;
      return tabulate(
        (theta) => {
          const r = start * Math.exp(widen * theta);
          return [ox + r * Math.cos(theta), oy - r * Math.sin(theta)];
        },
        0,
        0.004,
        ([x, y]) => Math.hypot(x - ox, y - oy) <= far,
        (age) => SPEED * (1 + 1.6 * age)
      );
    }
  }
}

const STEP = 2; // px between points drawn along a curve

/** SVG for one trace, as it is now. */
export function traceMarkup(trace: Trace, frame: Frame): string {
  const { head, tail } = trace;
  if (head <= tail) return "";
  const { at } = curveFor(trace.graphic, frame);
  const point = (p: number) => {
    const [x, y] = at(p);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let d = `M${point(tail)}`;
  for (let p = Math.ceil(tail / STEP) * STEP; p < head; p += STEP) d += ` L${point(p)}`;
  d += ` L${point(head)}`;
  return `<path class="fx-pen" d="${d}"/>`;
}
