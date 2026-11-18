"use client";

import { useEffect, useRef } from "react";
import { getTheme } from "@/lib/theme";

type P = [number, number];

// --- Tiling -----------------------------------------------------------------

const SQRT3_2 = Math.sqrt(3) / 2;
// Pieces never get thinner than this smallest angle (degrees).
const MIN_ANGLE = 14;
// Hard limits on piece size, as multiples of the target leaf area.
const ALWAYS_SPLIT = 6;
const NEVER_SPLIT = 0.22;

function area(a: P, b: P, c: P) {
  return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
}

function lerpP(a: P, b: P, t: number): P {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function dist(a: P, b: P) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function minAngle(a: P, b: P, c: P) {
  const ab = dist(a, b), bc = dist(b, c), ca = dist(c, a);
  const angle = (opp: number, s1: number, s2: number) =>
    Math.acos(Math.max(-1, Math.min(1, (s1 * s1 + s2 * s2 - opp * opp) / (2 * s1 * s2))));
  return (Math.min(angle(bc, ab, ca), angle(ca, ab, bc), angle(ab, bc, ca)) * 180) / Math.PI;
}

function gaussian() {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * One random cut of triangle (a, b, c) into children that fit exactly.
 * Picks which side to cut (usually the longest, sometimes any) and where:
 *  - at the foot of the altitude → two right triangles
 *  - at a random point along the side → scalenes at varied angles
 *  - (big pieces only) at the side midpoints → four similar triangles
 * Falls back to the longest side's midpoint if a cut would make a sliver.
 */
function cut(a: P, b: P, c: P, variety: number, leafArea: number): [P, P, P][] {
  const verts: P[] = [a, b, c];
  // Side i runs from verts[i+1] to verts[i+2], opposite apex verts[i].
  const sideLen = (i: number) => dist(verts[(i + 1) % 3], verts[(i + 2) % 3]);
  const longest = [0, 1, 2].reduce((m, i) => (sideLen(i) > sideLen(m) ? i : m), 0);
  const k = Math.random() < 1 - 0.5 * variety ? longest : Math.floor(Math.random() * 3);
  const p = verts[k], q = verts[(k + 1) % 3], r = verts[(k + 2) % 3];

  const ok = (tris: [P, P, P][]) => tris.every((t) => minAngle(...t) >= MIN_ANGLE);
  const roll = Math.random();

  if (roll < 0.1 && area(a, b, c) > 3 * leafArea) {
    const pq = lerpP(p, q, 0.5), qr = lerpP(q, r, 0.5), rp = lerpP(r, p, 0.5);
    return [[p, pq, rp], [pq, q, qr], [rp, qr, r], [pq, qr, rp]];
  }

  let t: number;
  if (roll < 0.3) {
    // Foot of the altitude from p onto side q→r.
    const dx = r[0] - q[0], dy = r[1] - q[1];
    t = ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy);
    if (t < 0.2 || t > 0.8) t = 0.5;
  } else {
    t = 0.5 + (Math.random() - 0.5) * 0.7 * variety;
  }
  const m = lerpP(q, r, t);
  const split: [P, P, P][] = [[p, q, m], [p, m, r]];
  if (ok(split)) return split;

  const lp = verts[longest], lq = verts[(longest + 1) % 3], lr = verts[(longest + 2) % 3];
  const mid = lerpP(lq, lr, 0.5);
  return [[lp, lq, mid], [lp, mid, lr]];
}

/**
 * Grows the tiling as a random tree: the root is the whole viewport (two
 * triangles across a random diagonal), and each node is cut by cut() into
 * children until it's small enough. "Small enough" is a per-node random
 * threshold around the target size, so some branches stop early (big
 * pieces) and others keep going (clusters of small ones). Leaves are the
 * tiles. --tri-variety scales all of the randomness.
 */
function growTree(width: number, height: number, size: number, variety: number): [P, P, P][] {
  const leafArea = (size * size * SQRT3_2) / 2;
  const pad = 2;
  const tl: P = [-pad, -pad], tr: P = [width + pad, -pad];
  const br: P = [width + pad, height + pad], bl: P = [-pad, height + pad];
  const stack: { tri: [P, P, P]; depth: number }[] =
    Math.random() < 0.5
      ? [{ tri: [tl, tr, br], depth: 0 }, { tri: [tl, br, bl], depth: 0 }]
      : [{ tri: [tr, br, bl], depth: 0 }, { tri: [tr, bl, tl], depth: 0 }];

  const leaves: [P, P, P][] = [];
  while (stack.length) {
    const { tri, depth } = stack.pop()!;
    const A = area(...tri);
    const threshold = leafArea * Math.exp(gaussian() * 0.9 * variety);
    const split =
      depth < 24 && A > NEVER_SPLIT * leafArea && (A > ALWAYS_SPLIT * leafArea || A > threshold);
    if (split) {
      for (const child of cut(...tri, variety, leafArea)) stack.push({ tri: child, depth: depth + 1 });
    } else {
      leaves.push(tri);
    }
  }
  return leaves;
}

// --- Tiles ------------------------------------------------------------------

type Tri = {
  /** Vertices and centroid, in CSS px. */
  ax: number; ay: number;
  bx: number; by: number;
  cx: number; cy: number;
  mx: number; my: number;
  /** Red side up right now. Clear tiles are never drawn at all. */
  red: boolean;
  /** Red side up once the intro settles. */
  endsRed: boolean;
  /** Covers part of the name, which is cut out of it. Always ends red. */
  etched: boolean;
  /** performance.now() when a click flip started, or -1. */
  flipStart: number;
  /** Intro: the edge it unfolds from (a point on it and its unit normal,
   *  pointing into the tile), when it starts unfolding, and when it's in
   *  place (-1 once settled, or with no intro). */
  hx: number; hy: number;
  nx: number; ny: number;
  hingeAt: number;
  settleAt: number;
};

type Grid = {
  tris: Tri[];
  /** Spatial buckets (BUCKET px square) of tiles, for hit-testing. */
  buckets: Map<number, Tri[]>;
};

const BUCKET = 48;

function bucketKey(bx: number, by: number) {
  return (bx + 1000) * 10000 + (by + 1000);
}

function buildGrid(width: number, height: number, size: number, variety: number): Grid {
  const tris: Tri[] = [];
  const buckets = new Map<number, Tri[]>();
  for (const [[ax, ay], [bx, by], [cx, cy]] of growTree(width, height, size, variety)) {
    const t: Tri = {
      ax, ay, bx, by, cx, cy,
      mx: (ax + bx + cx) / 3,
      my: (ay + by + cy) / 3,
      red: true,
      endsRed: true,
      etched: false,
      flipStart: -1,
      hx: 0, hy: 0, nx: 0, ny: 0,
      hingeAt: -1,
      settleAt: -1,
    };
    tris.push(t);
    const x0 = Math.floor(Math.min(ax, bx, cx) / BUCKET);
    const x1 = Math.floor(Math.max(ax, bx, cx) / BUCKET);
    const y0 = Math.floor(Math.min(ay, by, cy) / BUCKET);
    const y1 = Math.floor(Math.max(ay, by, cy) / BUCKET);
    for (let i = x0; i <= x1; i++) {
      for (let j = y0; j <= y1; j++) {
        const key = bucketKey(i, j);
        const list = buckets.get(key);
        if (list) list.push(t);
        else buckets.set(key, [t]);
      }
    }
  }
  return { tris, buckets };
}

function sign(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  return (px - bx) * (ay - by) - (ax - bx) * (py - by);
}

function contains(t: Tri, x: number, y: number) {
  const d1 = sign(x, y, t.ax, t.ay, t.bx, t.by);
  const d2 = sign(x, y, t.bx, t.by, t.cx, t.cy);
  const d3 = sign(x, y, t.cx, t.cy, t.ax, t.ay);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

function hitTest(grid: Grid, x: number, y: number): Tri | null {
  const list = grid.buckets.get(bucketKey(Math.floor(x / BUCKET), Math.floor(y / BUCKET)));
  return list?.find((t) => contains(t, x, y)) ?? null;
}

/** Whether a tile is mid-animation (intro or click flip). */
function moving(t: Tri) {
  return t.settleAt >= 0 || t.flipStart >= 0;
}

/**
 * Adds a triangle to a path, always in the same winding order, so tiles
 * combined into one path fill as a union (even where they overlap) with no
 * seams along shared edges. `squash` narrows it horizontally around its
 * centroid (a click flip in progress).
 */
function tracePath(path: CanvasRenderingContext2D | Path2D, t: Tri, squash = 1) {
  const ax = t.mx + (t.ax - t.mx) * squash;
  const bx = t.mx + (t.bx - t.mx) * squash;
  const cx = t.mx + (t.cx - t.mx) * squash;
  const clockwise = (bx - ax) * (t.cy - t.ay) - (cx - ax) * (t.by - t.ay) > 0;
  path.moveTo(ax, t.ay);
  if (clockwise) {
    path.lineTo(bx, t.by);
    path.lineTo(cx, t.cy);
  } else {
    path.lineTo(cx, t.cy);
    path.lineTo(bx, t.by);
  }
  path.closePath();
}

// --- Name -------------------------------------------------------------------

const NAME = "MATTHEW DASILVA";
// Gap above the name, in px.
const NAME_TOP = 56;
// Extra letter weight: stroke width around each glyph, as a share of the
// font size.
const NAME_WEIGHT = 0.045;

type NameArt = {
  /** The letterforms, solid, at device-pixel resolution, same size as the
   *  canvas: erased out of the red tiles to cut the name through them. */
  cut: HTMLCanvasElement;
  /** Alpha mask of the letterforms, in CSS px, for picking tiles. */
  mask: Uint8ClampedArray;
  /** Bottom edge of the name, in CSS px. */
  bottom: number;
};

/**
 * Lays the name out as one big block across the top of the viewport (two
 * lines on narrow screens) and renders the stencil that cuts it out of the
 * tiles. Letters are stroked as well as filled (NAME_WEIGHT) to read heavier
 * than the font's own boldest weight.
 */
function buildNameArt(width: number, height: number, dpr: number): NameArt {
  const family =
    getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() ||
    "Georgia, serif";
  const lines = width >= 720 ? [NAME] : NAME.split(" ");

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = Math.max(1, Math.round(width));
  maskCanvas.height = Math.max(1, Math.round(height));
  const m = maskCanvas.getContext("2d", { willReadFrequently: true })!;

  let fontSize = 400;
  m.font = `900 ${fontSize}px ${family}`;
  const widest = Math.max(...lines.map((l) => m.measureText(l).width));
  // Leave room for the stroke thickening each letter on both sides.
  fontSize *= (width * 0.86) / widest;
  fontSize = Math.min(fontSize, (height * 0.3) / lines.length);
  const lineH = fontSize * 1.06;
  const stroke = fontSize * NAME_WEIGHT;

  const drawText = (c: CanvasRenderingContext2D) => {
    c.font = `900 ${fontSize}px ${family}`;
    c.textAlign = "center";
    c.textBaseline = "top";
    c.lineWidth = stroke;
    c.lineJoin = "miter";
    c.miterLimit = 2;
    lines.forEach((line, i) => {
      const y = NAME_TOP + stroke / 2 + i * lineH;
      c.fillText(line, width / 2, y);
      c.strokeText(line, width / 2, y);
    });
  };

  drawText(m);
  const alpha = m.getImageData(0, 0, maskCanvas.width, maskCanvas.height).data;
  const mask = new Uint8ClampedArray(maskCanvas.width * maskCanvas.height);
  for (let i = 0; i < mask.length; i++) mask[i] = alpha[i * 4 + 3];

  const cutCanvas = document.createElement("canvas");
  cutCanvas.width = Math.round(width * dpr);
  cutCanvas.height = Math.round(height * dpr);
  const g = cutCanvas.getContext("2d")!;
  g.scale(dpr, dpr);
  drawText(g);

  return { cut: cutCanvas, mask, bottom: NAME_TOP + stroke + lines.length * lineH };
}

/** Marks tiles that overlap the name; they always end red. */
function markEtched(grid: Grid, name: NameArt, width: number) {
  const w = Math.round(width);
  const h = name.mask.length / w;
  for (const t of grid.tris) {
    t.etched = false;
    const x0 = Math.max(0, Math.floor(Math.min(t.ax, t.bx, t.cx)));
    const x1 = Math.min(w - 1, Math.ceil(Math.max(t.ax, t.bx, t.cx)));
    const y0 = Math.max(0, Math.floor(Math.min(t.ay, t.by, t.cy)));
    const y1 = Math.min(h - 1, Math.ceil(Math.max(t.ay, t.by, t.cy)));
    if (y0 > name.bottom + 4) continue;
    scan: for (let y = y0; y <= y1; y += 2) {
      for (let x = x0; x <= x1; x += 2) {
        if (name.mask[y * w + x] > 64 && contains(t, x, y)) {
          t.etched = true;
          break scan;
        }
      }
    }
    if (t.etched) {
      t.endsRed = true;
      if (!moving(t)) t.red = true;
    }
  }
}

// How many tiles start clear.
const MISSING_TILES = 3;

/**
 * Clears MISSING_TILES tiles, picked at random from tiles that aren't part
 * of the name, sit fully on screen, and aren't behind the content card
 * (anything below its top edge, since it grows as its sections reveal). Tops
 * up after markEtched, in case the name claimed one already picked.
 */
function pickMissing(grid: Grid, width: number, height: number, card: DOMRect | null) {
  let missing = grid.tris.filter((t) => !t.endsRed).length;
  const underCard = (x: number, y: number) =>
    !!card && x >= card.left && x <= card.right && y >= card.top;
  const pool = grid.tris.filter((t) => {
    if (t.etched || !t.endsRed) return false;
    const xs = [t.ax, t.bx, t.cx], ys = [t.ay, t.by, t.cy];
    if (Math.min(...xs) < 0 || Math.max(...xs) > width) return false;
    if (Math.min(...ys) < 0 || Math.max(...ys) > height) return false;
    // Sample across the whole tile: a big one can straddle the card with
    // every corner outside it.
    const n = 8;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; i + j <= n; j++) {
        const u = i / n, v = j / n, w = 1 - u - v;
        if (underCard(u * t.ax + v * t.bx + w * t.cx, u * t.ay + v * t.by + w * t.cy)) return false;
      }
    }
    return true;
  });
  while (missing < MISSING_TILES && pool.length) {
    const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    t.endsRed = false;
    if (!moving(t)) t.red = false;
    missing++;
  }
}

// --- Animation --------------------------------------------------------------

// Click flip (red → clear) duration.
const FLIP_MS = 650;
// Intro: every red tile unfolds from one of its edges at a random moment.
const INTRO_MS = 3000;
// Nothing starts before this many ms in.
const INTRO_LEAD = 300;
// How long one tile takes to unfold.
const HINGE_MS = 420;

/** Gives every tile a hinge edge and a random moment to unfold from it. */
function startIntro(grid: Grid, now: number) {
  for (const t of grid.tris) {
    // Hinge edge: from vertex k to the next, normal toward the third vertex.
    const v: P[] = [[t.ax, t.ay], [t.bx, t.by], [t.cx, t.cy]];
    const k = Math.floor(Math.random() * 3);
    const [p, q, r] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]];
    const len = dist(p, q) || 1;
    let nx = -(q[1] - p[1]) / len, ny = (q[0] - p[0]) / len;
    if ((r[0] - p[0]) * nx + (r[1] - p[1]) * ny < 0) { nx = -nx; ny = -ny; }
    t.hx = p[0]; t.hy = p[1]; t.nx = nx; t.ny = ny;
    t.hingeAt = now + INTRO_LEAD + Math.random() * (INTRO_MS - HINGE_MS - INTRO_LEAD);
    t.settleAt = t.hingeAt + HINGE_MS;
  }
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Full-viewport background of randomly cut triangles that fit together
 * exactly (see growTree). A tile is either red or clear; clear tiles are not
 * drawn at all, so the WaveField behind shows through untouched.
 *
 * - Every tile starts red except MISSING_TILES clear ones. Clicking a red
 *   tile flips it clear for good; clear tiles ignore clicks.
 * - On first load each red tile unfolds from one of its edges at a random
 *   moment over ~INTRO_MS.
 * - The name is cut out of the red tiles across the top (see buildNameArt).
 *
 * Drawing: all red tiles in their home spots (including ones mid click flip)
 * are filled as one combined path, so neighbors never show a seam and
 * nothing is ever stroked; only intro tiles unfolding are drawn one by one. Clicks on links, buttons or anything marked data-no-flip (the
 * content card) are ignored. Sets --name-bottom on <html> so the page can
 * start its content below the name.
 */
export function TriangleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let grid: Grid | null = null;
    let name: NameArt | null = null;
    let width = 0;
    let height = 0;
    let raf = 0;
    let introEnd = 0;

    const layoutName = () => {
      if (!grid) return;
      name = buildNameArt(width, height, window.devicePixelRatio || 1);
      markEtched(grid, name, width);
      // Set first, so the card's rect below reflects where it now sits.
      document.documentElement.style.setProperty("--name-bottom", `${Math.round(name.bottom)}px`);
      const card = document.querySelector("[data-no-flip]")?.getBoundingClientRect() ?? null;
      pickMissing(grid, width, height, card);
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const theme = getTheme();
      grid = buildGrid(width, height, theme.triSize || 110, theme.triVariety);
      layoutName();
    };

    resize();
    if (grid && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const now = performance.now();
      startIntro(grid, now);
      introEnd = now + INTRO_MS;
    }
    // The display font may not be loaded yet on first layout; redo the name
    // (not the tiles) once it is.
    document.fonts?.ready.then(layoutName);

    const onClick = (e: MouseEvent) => {
      if (!grid || performance.now() < introEnd) return;
      if (e.target instanceof Element && e.target.closest("a, button, input, label, [data-no-flip]")) {
        return;
      }
      const t = hitTest(grid, e.clientX, e.clientY);
      if (t?.red && !moving(t)) t.flipStart = performance.now();
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!grid) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getTheme().triColor;

      // Every red tile in its home spot (resting or mid click flip), filled
      // as one shape.
      const solid = new Path2D();
      const nameTiles = new Path2D();
      const unfolding: { t: Tri; s: number }[] = [];

      for (const t of grid.tris) {
        if (t.etched) tracePath(nameTiles, t);

        if (t.settleAt >= 0) {
          if (now >= t.settleAt) {
            t.settleAt = -1;
            t.red = t.endsRed;
          } else {
            // Unfolding: scaled along the hinge normal from 0 (flat against
            // the edge) to 1 (home). Before its turn, nothing shows.
            const p = (now - t.hingeAt) / HINGE_MS;
            if (t.endsRed && p > 0) unfolding.push({ t, s: Math.sin((easeInOut(p) * Math.PI) / 2) });
            continue;
          }
        }

        if (t.flipStart >= 0) {
          // Click flip: the red face narrows to nothing around the centroid,
          // then the tile is clear.
          const e = easeInOut(Math.min(1, (now - t.flipStart) / FLIP_MS));
          if (e >= 0.5) {
            t.flipStart = -1;
            t.red = false;
            continue;
          }
          tracePath(solid, t, Math.cos(e * Math.PI));
          continue;
        }

        if (t.red) tracePath(solid, t);
      }

      ctx.fill(solid);

      // Cut the name out of everything in place over the name tiles, in one
      // pass over their combined footprint.
      if (name) {
        ctx.save();
        ctx.clip(nameTiles);
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(name.cut, 0, 0, width, height);
        ctx.restore();
      }

      // Unfolding tiles go on top, each with its own slice of the name
      // folded along with it.
      for (const { t, s } of unfolding) {
        const k = s - 1;
        ctx.save();
        ctx.translate(t.hx, t.hy);
        ctx.transform(1 + k * t.nx * t.nx, k * t.nx * t.ny, k * t.nx * t.ny, 1 + k * t.ny * t.ny, 0, 0);
        ctx.translate(-t.hx, -t.hy);
        ctx.beginPath();
        tracePath(ctx, t);
        ctx.fill();
        if (t.etched && name) {
          ctx.clip();
          ctx.globalCompositeOperation = "destination-out";
          ctx.drawImage(name.cut, 0, 0, width, height);
        }
        ctx.restore();
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("click", onClick);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("click", onClick);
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
