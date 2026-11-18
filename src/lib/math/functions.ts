/**
 * This file is the one place you're meant to edit. Everything under
 * src/components/canvas/* and src/lib/math/engine.ts just calls these
 * functions and draws whatever they return — swap in your own PDE-flavored
 * shapes here and the border/transition should just work.
 *
 * Domain convention: x is normalized to [-1, 1] (left to right), t is
 * normalized to [0, 1] (start state to end state). Return values are also
 * expected to roughly land in [-1, 1] — the renderers scale to the canvas.
 */

export type Fn = (x: number, t: number) => number;

const TAU = Math.PI * 2;

/** Base parametric interpolation — the "resting" shape at a given t. */
export const f: Fn = (x, t) => 1 - Math.cos(t / 2) + t * (x + 2) / 6;

/** g(x, t) — a demo variation. Replace with whatever you're exploring. */
export const g: Fn = (x, t) => Math.sin(x*t / 3)*Math.exp(-t) - Math.cos(x*t) - Math.sin((x + (Math.PI * t) / 3));

/** h(x, t) — defined in terms of f, per the outline. Replace freely. */
export const h: Fn = (x, t) => f(x - 2*t*Math.exp(-t), t) + g(x*Math.exp(-t), t) * f(x + t, t) + Math.sin(x*t / 2);

/**
 * Variations that all coincide at t = 0 and diverge as t moves toward 1 —
 * these are what the transition animates. Add/remove/edit freely; the engine
 * just draws whatever's in this array.
 */
export const variations: Fn[] = [
  (x, t) => h(x / 5 + t, t) * g(t / 5, t) + Math.sin(x * t / 25),
  (x, t) => h(t, t) * g(x - 5 * t, t),
  (x, t) => -1 * (h(x + t, t))**2 + 3 * Math.sin(t / 7) * h(x, t),
  (x, t) => -h(2 * x, t) * g(t, t),
  (x, t) => t * h(x, x),
  (x, t) => h(t, t) * g(t / 5, t),
  (x, t) => h(x, t) * g(t, x) - Math.sin(t),
];

/**
 * Border composition — per the outline, this is meant to be a log
 * composition of f and g. Drives the decorative frame around page content.
 */
export const border: Fn = (x, t) =>
  x * (h(t, x) - 4 * Math.sin(t * x));

/**
 * Auto-scaling so the renderers never have to assume a "reasonable" output
 * range from the functions above — whatever's currently written here (however
 * wild: recursive compositions, log/tan/pow blowups, whatever), the visuals
 * stay correctly sized. Two parts:
 *
 * - `safeEval` guards against a single NaN/Infinity sample (e.g. log(0) at a
 *   specific x,t) turning into a broken point on an otherwise-fine curve.
 * - `sampleMaxAbs` sweeps a function (or group of functions) across the
 *   domain these are meant to be called over — x in [-1,1], t in [0,1] — and
 *   returns the largest magnitude seen, which the renderers divide by to
 *   normalize output to roughly [-1,1] before applying their own
 *   pixel-space amplitude. A group (not each function individually) is
 *   sampled together for `variations` so the curves' relative sizes to each
 *   other are preserved — only the overall scale is normalized.
 */
export function safeEval(fn: Fn, x: number, t: number): number {
  const v = fn(x, t);
  return Number.isFinite(v) ? v : 0;
}

function sampleMaxAbs(fns: Fn[], xSteps = 48, tSteps = 24): number {
  let max = 0;
  for (let xi = 0; xi <= xSteps; xi++) {
    const x = (xi / xSteps) * 2 - 1;
    for (let ti = 0; ti <= tSteps; ti++) {
      const t = ti / tSteps;
      for (const fn of fns) {
        const v = Math.abs(safeEval(fn, x, t));
        if (v > max) max = v;
      }
    }
  }
  return max > 1e-6 ? max : 1;
}

/** Normalizing divisor for `variations` — see safeEval/sampleMaxAbs above. */
export const VARIATIONS_SCALE = sampleMaxAbs(variations);
/** Normalizing divisor for `border`. */
export const BORDER_SCALE = sampleMaxAbs([border]);
/** Normalizing divisor for the f/g idle-jitter pair. */
export const JITTER_SCALE = sampleMaxAbs([f, g]);
