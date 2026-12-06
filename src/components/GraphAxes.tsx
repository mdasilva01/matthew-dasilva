"use client";

import { useEffect, useRef, useState } from "react";
import type { Graphic } from "@/lib/content";
import { curveFor, traceMarkup, type Frame, type Trace } from "@/lib/hoverGraphics";

// The title page's graph paper gets x and y axes crossing at the centre of
// the page, with tick marks and arrows but no labels. Hovering (or
// focusing) a clue marked data-graphic draws its graphic on the axes in red
// pen (lib/hoverGraphics.ts): each hover starts a new trace, which grows
// while the hover lasts, then keeps its length and slides along its curve
// until it has left the page.

const ARROW = 8; // arrowhead length, px

/** Event name: dispatch on document with a Graphic (start) or null (stop). */
export const HOVER_GRAPHIC = "hover-graphic";

type Layout = { sq: number; originX: number; originY: number; width: number; height: number; left: number; right: number; top: number; bottom: number };

function measure(): Layout {
  const sq = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sq")) || 24;
  const width = document.documentElement.clientWidth;
  const height = document.body.clientHeight;
  // The paper's lines sit half a pixel before each multiple of a square
  // (globals.css draws them at -1px), so the axes land exactly on them.
  const onLine = (n: number) => n * sq - 0.5;
  return {
    sq,
    width,
    height,
    originX: onLine(Math.round(width / 2 / sq)),
    originY: onLine(Math.round(height / 2 / sq)),
    left: onLine(1),
    right: onLine(Math.floor(width / sq) - 1),
    top: onLine(1),
    bottom: onLine(Math.floor(height / sq) - 1),
  };
}

export function GraphAxes() {
  const [layout, setLayout] = useState<Layout | null>(null);
  // The traces on the page (lib/hoverGraphics.ts).
  const traces = useRef<Trace[]>([]);
  const effectsRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const update = () => setLayout(measure());
    update();
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!layout) return undefined;
    const { sq, originX, originY, left, width, height } = layout;
    const frame: Frame = { sq, ox: originX, oy: originY, left, width, height };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      const group = effectsRef.current;
      if (group) group.innerHTML = traces.current.map((trace) => traceMarkup(trace, frame)).join("");
    };
    draw();

    const start = (graphic: Graphic) => {
      traces.current.forEach((trace) => (trace.growing = false));
      // With reduced motion, a hover just shows a long stretch of the curve,
      // still, until it ends.
      traces.current.push({ graphic, head: reducedMotion ? width * 1.5 : 0, tail: 0, growing: true });
      draw();
    };
    const stop = () => {
      if (reducedMotion) traces.current = [];
      traces.current.forEach((trace) => (trace.growing = false));
      draw();
    };
    // Only the clue's own text and squares count (see .clue-link in
    // globals.css, which is only as wide as they are).
    const trigger = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("[data-graphic]") : null);
    const onOver = (event: Event) => {
      const into = trigger(event.target);
      if (into && into !== trigger((event as MouseEvent).relatedTarget)) start(into.dataset.graphic as Graphic);
    };
    const onOut = (event: Event) => {
      const from = trigger(event.target);
      if (from && from !== trigger((event as MouseEvent).relatedTarget)) stop();
    };
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("focusin", onOver);
    document.addEventListener("focusout", onOut);
    // The title grid says which word is pointed at directly (its squares are
    // shared between words, so data-graphic can't say): a graphic, or null.
    const onGraphic = (event: Event) => {
      const graphic = (event as CustomEvent<Graphic | null>).detail;
      if (graphic) start(graphic);
      else stop();
    };
    document.addEventListener(HOVER_GRAPHIC, onGraphic);

    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Real time, so slow frames don't slow the traces (capped, so a tab
      // coming back from the background doesn't jump them far ahead).
      const dt = Math.min(0.5, (now - last) / 1000);
      last = now;
      if (traces.current.length && !reducedMotion) {
        traces.current.forEach((trace) => {
          const move = curveFor(trace.graphic, frame).speed * dt;
          trace.head += move;
          // Let go: the tail moves by the same distance along the curve, so
          // the length holds.
          if (!trace.growing) trace.tail += move;
        });
        // Gone once the tail has run off the end of the curve (off the page).
        traces.current = traces.current.filter((trace) => trace.tail < curveFor(trace.graphic, frame).length);
        draw();
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("focusin", onOver);
      document.removeEventListener("focusout", onOut);
      document.removeEventListener(HOVER_GRAPHIC, onGraphic);
    };
  }, [layout]);

  if (!layout) return null;
  const { sq, originX, originY, width, height, left, right, top, bottom } = layout;
  const quarter = 2 * sq;

  // Ticks every quarter period along x, and at ±1 (two squares) along y,
  // outwards from the origin both ways.
  const xTicks: number[] = [];
  for (let x = originX + quarter; x < right - quarter / 2; x += quarter) xTicks.push(x);
  for (let x = originX - quarter; x > left + quarter / 2; x -= quarter) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = originY + quarter; y < bottom - quarter / 2; y += quarter) yTicks.push(y);
  for (let y = originY - quarter; y > top + quarter / 2; y -= quarter) yTicks.push(y);

  return (
    <svg className="graph-axes" width={width} height={height} aria-hidden="true">
      <path className="axis" d={`M${left} ${originY} L${right} ${originY} M${originX} ${top} L${originX} ${bottom}`} />
      {/* Arrowheads at all four ends: both axes run on forever. */}
      <path
        className="axis"
        d={[
          `M${right - ARROW} ${originY - ARROW / 2} L${right} ${originY} L${right - ARROW} ${originY + ARROW / 2}`,
          `M${left + ARROW} ${originY - ARROW / 2} L${left} ${originY} L${left + ARROW} ${originY + ARROW / 2}`,
          `M${originX - ARROW / 2} ${top + ARROW} L${originX} ${top} L${originX + ARROW / 2} ${top + ARROW}`,
          `M${originX - ARROW / 2} ${bottom - ARROW} L${originX} ${bottom} L${originX + ARROW / 2} ${bottom - ARROW}`,
        ].join(" ")}
      />
      <path
        className="axis"
        d={[...xTicks.map((x) => `M${x} ${originY - 4} L${x} ${originY + 4}`), ...yTicks.map((y) => `M${originX - 4} ${y} L${originX + 4} ${y}`)].join(" ")}
      />
      <g ref={effectsRef} className="hover-graphics" />
    </svg>
  );
}
