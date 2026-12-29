"use client";

import { useState, type CSSProperties } from "react";
import type { ProjectPage } from "@/lib/content";

// How one groove draws a picture: the cam from its end, the drawing, and the two
// motions the groove carries, all worked out from the same closed path. Sizes
// are the real cam's, in mm (LOCKED_BARREL in public/cam/index.html).
const RADIUS = [16.73, 27.74];
const TRAVEL = 12.33;
const HUB = 6.62;

const N = 240;
/** Where the crank starts, as a share of a turn. */
const START = 0.3;
/** Where it was left, so the squares that turn over show the same thing. */
let latest = START;

type Point = [number, number];

/** A heart, its point and dip rounded off so a follower could get around them. */
const heart = (t: number): Point => [13 * Math.sin(t) - 3.2 * Math.sin(3 * t), 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)];

/** The groove at N even steps along the path: [side to side, radius], in mm. */
const groove: Point[] = (() => {
  const dense = Array.from({ length: 2001 }, (_, i) => heart((i / 2000) * 2 * Math.PI));
  const along = [0];
  for (let i = 1; i < dense.length; i++) along.push(along[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const fit = (values: number[], from: number, to: number) => {
    const [low, high] = [Math.min(...values), Math.max(...values)];
    return values.map((value) => from + ((value - low) / (high - low)) * (to - from));
  };
  const even = Array.from({ length: N }, (_, i) => dense[along.findIndex((length) => length >= (i / N) * along[2000])]);
  const xs = fit(even.map(([x]) => x), -TRAVEL / 2, TRAVEL / 2);
  const rs = fit(even.map(([, y]) => y), RADIUS[0], RADIUS[1]);
  return xs.map((x, i) => [x, rs[i]]);
})();
const at = (step: number) => groove[step % N];

const path = (points: Point[], isClosed = false) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (isClosed ? " Z" : "");

// The cam, seen along its axle, at 2.6 px to the mm.
const CAM = { x: 84, y: 106, scale: 2.6 };
const outline = path(
  groove.map(([, r], i) => {
    const angle = (i / N) * 2 * Math.PI;
    return [r * CAM.scale * Math.sin(angle), -r * CAM.scale * Math.cos(angle)];
  }),
  true,
);

// The drawing, bigger.
const DRAWING = { x: 258, y: 106, scale: 8.6 };
const middle = (RADIUS[0] + RADIUS[1]) / 2;
const drawn = ([x, r]: Point): Point => [DRAWING.x + x * DRAWING.scale, DRAWING.y - (r - middle) * DRAWING.scale];
const drawing = groove.map(drawn);

// The two motions over one turn.
const STRIP = { left: 8, width: 324, height: 34 };
const across = (step: number) => STRIP.left + (step / N) * STRIP.width;
const strips = [
  { top: 206, value: ([, r]: Point) => (RADIUS[1] - r) / (RADIUS[1] - RADIUS[0]) },
  { top: 262, value: ([x]: Point) => 0.5 - x / TRAVEL },
].map(({ top, value }) => {
  const y = (step: number) => top + value(at(step)) * STRIP.height;
  return { top, y, line: path(Array.from({ length: N + 1 }, (_, i) => [across(i), y(i)])) };
});

export function CamFigure({ title, note, labels, slider }: ProjectPage["figure"]) {
  const [turn, setTurn] = useState(() => latest);
  const step = Math.round(turn * N);
  const [penX, penY] = drawn(at(step));
  const followerY = CAM.y - at(step)[1] * CAM.scale;

  return (
    <section className="paper cam-figure">
      <h2>{title}</h2>
      <svg viewBox="0 0 340 302" aria-hidden="true">
        <text x={STRIP.left} y={12}>{labels[0]}</text>
        <text x={190} y={12}>{labels[1]}</text>

        <g transform={`translate(${CAM.x} ${CAM.y}) rotate(${((-step / N) * 360).toFixed(1)})`}>
          <path d={outline} />
          <circle r={HUB * CAM.scale} />
          {/* The square hole the crank goes in. */}
          <path d="M 0 -8 L 8 0 L 0 8 L -8 0 Z" />
        </g>
        <path d={`M ${CAM.x} ${(followerY - 5).toFixed(1)} L ${CAM.x} 20`} />
        <circle cx={CAM.x} cy={followerY.toFixed(1)} r={5} className="is-pen" />

        <path d={path(drawing, true)} className="is-faint" />
        <path d={path([...drawing, drawing[0]].slice(0, step + 1))} className="is-red" />
        <circle cx={penX.toFixed(1)} cy={penY.toFixed(1)} r={5} className="is-pen" />

        {strips.map(({ top, y, line }, i) => (
          <g key={top}>
            <text x={STRIP.left} y={top - 8}>{labels[i + 2]}</text>
            <path d={line} />
            <path d={`M ${across(step).toFixed(1)} ${top} L ${across(step).toFixed(1)} ${top + STRIP.height + 4}`} className="is-faint" />
            <circle cx={across(step).toFixed(1)} cy={y(step).toFixed(1)} r={5} className="is-pen" />
          </g>
        ))}
      </svg>
      <input
        type="range"
        min={0}
        max={1}
        step={1 / N}
        value={turn}
        aria-label={slider}
        aria-valuetext={`${Math.round(turn * 360)}°`}
        style={{ "--turned": turn } as CSSProperties}
        onChange={(event) => {
          latest = Number(event.target.value);
          setTurn(latest);
        }}
      />
      <p className="hand">{note}</p>
    </section>
  );
}
