/**
 * The red-pen curves the contact links draw (components/PenCurves.tsx), one
 * for what each link is: Email writes cursive loops, GitHub's line crosses
 * itself and comes back like a branch, LinkedIn's spreads out from one point.
 *
 * Each starts at the foot of a letter in its link and is measured by p, the true distance along it
 * in px, so the pen moves at one speed however the curve bends. Every curve
 * takes CROSSING_SECONDS to leave the page.
 */

export type CurveName = "loops" | "eight" | "spiral";
type Point = [number, number];

export type Curve = {
  /** The point p px along the curve. */
  at: (p: number) => Point;
  /** Its length, to where it has left the page. */
  length: number;
  /** Speed along it, px per second. */
  speed: number;
};

const CROSSING_SECONDS = 10;

/**
 * The curve from `start`, a letter's foot, setting off the way that leg points.
 * `unit` is half a crossword square, `width` the page's, and `height` the window's.
 */
export function buildCurve(name: CurveName, start: Point, { unit, width, height }: { unit: number; width: number; height: number }): Curve {
  const [x0, y0] = start;
  // The first stroke goes on down below the clues, so the rest clears the links.
  const sink = (t: number) => 2.4 * unit * (1 - Math.exp(-t));
  switch (name) {
    // A looped (prolate) cycloid, rolling right, picked up partway down a loop.
    case "loops": {
      const roll = 0.55 * unit; // px right per radian
      const radius = 1.2 * unit;
      const from = 1.8;
      const x = (t: number) => roll * t - radius * Math.sin(t);
      const y = (t: number) => -radius * Math.cos(t) + sink(t - from);
      return tabulate((t) => [x0 + x(t) - x(from), y0 + y(t) - y(from)], from, 0.02, ([px]) => px - 2 * radius <= width);
    }
    // The cam's figure-eight (a 1:2 Lissajous curve), drifting right as it
    // traces, so sideways eights chain across the page. From its left end, heading down.
    case "eight": {
      const wide = 4 * unit; // half the width of an eight
      const tall = 1.8 * unit; // half its height
      const drift = 0.95 * unit; // px right per radian
      const from = -Math.asin(drift / wide);
      const x = (t: number) => drift * t - wide * Math.cos(t);
      const y = (t: number) => tall * Math.sin(2 * t) + sink(t - from);
      return tabulate((t) => [x0 + x(t) - x(from), y0 + y(t) - y(from)], from, 0.01, ([px]) => px - 2 * wide <= width);
    }
    // A logarithmic spiral, widening by e^0.25 a radian until it's off screen.
    // It sets off down and to the right, the way the K's leg was going.
    case "spiral": {
      const from = -0.45;
      const far = Math.hypot(Math.max(x0, width - x0), height);
      return tabulate(
        (angle) => {
          const r = 5 * Math.exp(0.25 * (angle - from));
          return [x0 + r * Math.cos(angle) - 5 * Math.cos(from), y0 + r * Math.sin(angle) - 5 * Math.sin(from)];
        },
        from,
        0.004,
        ([x, y]) => Math.hypot(x - x0, y - y0) <= far
      );
    }
  }
}

/** A curve from points at u = from, from + du, ... while `keep(point)` holds, with their running length. */
function tabulate(raw: (u: number) => Point, from: number, du: number, keep: (point: Point) => boolean): Curve {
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
  return { at, length, speed: length / CROSSING_SECONDS };
}

const STEP = 2; // px between the points drawn

/** SVG path data for the curve from `tail` to `head`, px along it. */
export function stretch({ at }: Curve, tail: number, head: number): string {
  const point = (p: number) => at(p).map((n) => n.toFixed(1)).join(" ");
  let d = `M${point(tail)}`;
  for (let p = Math.ceil(tail / STEP) * STEP; p < head; p += STEP) d += `L${point(p)}`;
  return `${d}L${point(head)}`;
}
