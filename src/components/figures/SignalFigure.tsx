"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { isStill, PAGE_TURN } from "../turn";
import { closeUp } from "./foliageWaves";

// A sound comes in from the left as a pen line, and frays. Its pieces drift
// off to the right, growing and straightening as they go, and the furthest
// click into the crossword as black squares. It plays through once, when
// it's first seen, and stays as it ends. Pointing at it, or a tap, sends another
// wave through. The sound is real: one of Foliage's, up close.

type Shape = "wide" | "narrow";
type Point = [x: number, y: number];
/** A bit of the line: where it ends up, in squares (its middle), how big and how tilted, and when it leaves, in seconds. */
type Piece = { to: Point; size: number; thin: number; tilt: number; leaves: number; takes: number; isSquare: boolean };

/** One of the crossword's squares, in the drawing's units. */
const CELL = 40;
/** Points of the sound in a square. */
const POINTS = 16;
/** How thick the pen is, in squares. */
const PEN = 0.06;
/** How long it plays for, in seconds, and how far the sound moves in that time, in squares. */
const [PLAY, FLOW] = [6.5, 9];
/** Where in the sound it starts, so that it ends on a loud part of it. */
const START = 15;
/** The same for a wave sent through it afterwards. */
const [AGAIN, AGAIN_FLOW] = [2.8, 3];

/**
 * On each size of screen: the squares it covers, where the line has frayed
 * away, the first of the crossword's squares in each row (the paper crumbles,
 * so it's uneven), and the squares that end up black, as [column, row].
 */
const LAYOUTS: Record<Shape, { cols: number; rows: number; end: number; edge: number[]; black: Point[]; bits: number }> = {
  wide: { cols: 17, rows: 5, end: 6.2, edge: [13, 11, 12, 11, 13], black: [[14, 0], [12, 1], [16, 1], [14, 2], [15, 2], [11, 3], [13, 4]], bits: 44 },
  narrow: { cols: 11, rows: 7, end: 4, edge: [9, 8, 7, 8, 7, 8, 9], black: [[9, 0], [8, 1], [10, 2], [7, 2], [8, 4], [9, 4], [10, 6]], bits: 34 },
};

/** The same run of chances from 0 to 1 every time. */
const chances = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow at both ends. */
const ease = (t: number) => t * t * (3 - 2 * t);

/** The pieces: the crossword's squares, and between them and the line, smaller and smaller bits. */
function scatter({ cols, rows, end, edge, black, bits }: (typeof LAYOUTS)[Shape]): Piece[] {
  const chance = chances(77);
  // The furthest leave first.
  const timed = (x: number) => ({ leaves: mix(2.4, 0.1, clamp((x - end) / (cols - end))) + chance() * 0.7, takes: 2.3 + chance() * 0.9 });
  const pieces: Piece[] = black.map(([x, y]) => ({ to: [x + 0.5, y + 0.5], size: 1, thin: 1, tilt: 0, isSquare: true, ...timed(x) }));
  for (let tries = 0; pieces.length < bits + black.length && tries < 4000; tries++) {
    // More of them near the line.
    const far = chance() ** 1.25;
    const x = mix(end - 0.9, Math.min(...edge) + 0.6, far);
    const y = rows / 2 + (chance() + chance() - 1) * mix(0.9, rows / 2 - 0.3, far);
    const size = mix(0.13, 0.6, far ** 1.2) * mix(0.75, 1.2, chance());
    const isOff = x + size * 0.75 > edge[Math.min(rows - 1, Math.max(0, Math.floor(y)))] || y - size * 0.75 < 0 || y + size * 0.75 > rows;
    const isClose = pieces.some((other) => Math.hypot(other.to[0] - x, other.to[1] - y) < (other.size + size) * 0.62 + 0.05);
    if (isOff || isClose) continue;
    pieces.push({ to: [x, y], size, thin: mix(0.35, 1, clamp(far * 1.5)), tilt: (chance() - 0.5) * mix(2.4, 0.25, far), isSquare: false, ...timed(x) });
  }
  return pieces;
}
const pieces = { wide: scatter(LAYOUTS.wide), narrow: scatter(LAYOUTS.narrow) };

/** The sound at x once it has `moved` on, from -1 to 1. */
const soundAt = (x: number, moved: number) => {
  const i = (x - moved) * POINTS;
  const at = (k: number) => closeUp[((k % closeUp.length) + closeUp.length) % closeUp.length] / 100;
  return mix(at(Math.floor(i)), at(Math.floor(i) + 1), i - Math.floor(i));
};

const units = (n: number) => (n * CELL).toFixed(1);

/** A rectangle around a middle, turned by `tilt`, as SVG path data. */
function box([x, y]: Point, width: number, height: number, tilt: number) {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
    const [w, h] = [(a * width) / 2, (b * height) / 2];
    return `${units(x + w * cos - h * sin)} ${units(y + w * sin + h * cos)}`;
  });
  return `M${corners.join("L")}Z`;
}

/**
 * The drawing `time` seconds in, with the sound `moved` squares along: the
 * line, the pieces still in pen, and the squares that have landed. `front` is
 * how far a wave sent through it has come.
 */
function draw(shape: Shape, time: number, moved: number, front = -99) {
  const { rows, end } = LAYOUTS[shape];
  const middle = rows / 2;
  /** How much the wave sent through is felt at x. */
  const swell = (x: number) => Math.exp(-(((x - front) / 1.3) ** 2));
  const lineAt = (x: number) => middle - soundAt(x, moved) * (rows / 2) * 0.56 * (1 + swell(x) * 0.45);

  let line = "";
  let isDown = false;
  for (let i = 0; i <= end * POINTS; i++) {
    const x = i / POINTS;
    // Frayed: more and longer gaps toward its end.
    const fray = clamp((x - (end - 2.6)) / 2.6);
    const isGap = Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)) < fray * 0.75;
    if (!isGap) line += `${isDown ? "L" : "M"}${units(x)} ${units(lineAt(x))}`;
    isDown = !isGap;
  }

  let flying = "";
  let landed = "";
  pieces[shape].forEach(({ to, size, thin, tilt, leaves, takes, isSquare }, i) => {
    const t = clamp((time - leaves) / takes);
    if (!t) return;
    if (t === 1 && isSquare) {
      landed += box(to, 1, 1, 0);
      return;
    }
    // It leaves from somewhere along the frayed part, lying along the line.
    const x = end - 1.8 + ((i * 0.618) % 1) * 1.7;
    const start: Point = [x, lineAt(x)];
    const slope = Math.atan2(lineAt(x + 0.06) - lineAt(x - 0.06), 0.12);
    const [along, grown] = [ease(t), ease(clamp(t * 1.15 - 0.15))];
    // Its way there bends, and a wave sent through later lifts it.
    const bend = Math.sin(along * Math.PI) * (i % 2 ? 0.55 : -0.55);
    const lift = isSquare ? 0 : swell(to[0]) * (i % 2 ? 0.28 : -0.28) * (1.3 - size);
    const at: Point = [mix(start[0], to[0], along), mix(start[1], to[1], along) + bend + lift];
    flying += box(at, mix(0.22 * clamp(t * 12), size, grown), mix(PEN, size * thin, grown), mix(slope, tilt, along) + (isSquare ? 0 : lift * 1.4));
  });
  return { line, flying, landed };
}

/** What doesn't move: the paper and its edges, and the crossword's squares where it has crumbled away. */
function ground({ cols, rows, edge }: (typeof LAYOUTS)[Shape]) {
  let [paper, squares] = ["", ""];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (x < edge[y]) paper += box([x + 0.5, y + 0.5], 1, 1, 0);
      else squares += box([x + 0.5, y + 0.5], 1, 1, 0);
    }
  }
  const [top, bottom] = [edge[0], edge[rows - 1]].map(units);
  return { paper, squares, border: `M${top} 0L0 0L0 ${units(rows)}L${bottom} ${units(rows)}` };
}

const NARROW = "(max-width: 1000px)";
const shapeNow = (): Shape => (window.matchMedia(NARROW).matches ? "narrow" : "wide");
const listen = (then: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", then);
  return () => query.removeEventListener("change", then);
};

export function SignalFigure() {
  const shape = useSyncExternalStore(listen, shapeNow, () => "wide" as const);
  const svg = useRef<SVGSVGElement>(null);
  const playing = useRef({ time: 0, moved: START, again: 0, frame: 0 });

  const show = (front?: number) => {
    const { time, moved } = playing.current;
    Object.entries(draw(shapeNow(), time, moved, front)).forEach(([name, d]) => svg.current?.querySelector(`.signal-${name}`)?.setAttribute("d", d));
  };

  /** Plays it through, or if it has been, sends another wave. */
  const play = () => {
    const state = playing.current;
    if (state.frame || isStill()) return;
    const isFirst = state.time < PLAY;
    let last = performance.now();
    const from = state.moved;
    state.again = 0;
    const step = (now: number) => {
      // Real time, but it waits for a tab you've left.
      const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      let isOver: boolean;
      if (isFirst) {
        state.time = Math.min(PLAY, state.time + seconds);
        // The sound slows to a stop.
        state.moved = START + FLOW * (1 - (1 - state.time / PLAY) ** 1.8);
        isOver = state.time === PLAY;
        show();
      } else {
        state.again = Math.min(AGAIN, state.again + seconds);
        const t = state.again / AGAIN;
        state.moved = from + AGAIN_FLOW * ease(t);
        isOver = t === 1;
        show(mix(-3, LAYOUTS[shapeNow()].cols + 3, t));
      }
      state.frame = isOver ? 0 : requestAnimationFrame(step);
    };
    state.frame = requestAnimationFrame(step);
  };

  useEffect(() => {
    const state = playing.current;
    if (isStill()) {
      Object.assign(state, { time: PLAY, moved: START + FLOW });
      show();
      return;
    }
    // Not until you can see it: on a phone it's further down the page.
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      watcher.disconnect();
      play();
    }, { threshold: 0.5 });
    const timer = setTimeout(() => watcher.observe(svg.current!), PAGE_TURN + 300);
    return () => {
      clearTimeout(timer);
      watcher.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
    // The other size of screen has its own drawing, which plays from the start or goes on from where this one was.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape]);

  const { cols, rows } = LAYOUTS[shape];
  const { paper, squares, border } = ground(LAYOUTS[shape]);
  return (
    <div className="signal-figure" aria-hidden="true" onPointerEnter={() => playing.current.time === PLAY && play()} onClick={() => playing.current.time === PLAY && play()}>
      <svg key={shape} ref={svg} viewBox={`0 0 ${cols * CELL} ${rows * CELL}`} preserveAspectRatio="none">
        <path d={paper} className="signal-paper" />
        <path d={squares} className="signal-squares" data-subpaths />
        <path d={border} className="signal-border" />
        <path d={draw(shape, 0, START).line} className="signal-line" />
        <path d="" className="signal-landed" data-subpaths />
        <path d="" className="signal-flying" data-subpaths />
      </svg>
    </div>
  );
}
