"use client";

import { useEffect, useRef } from "react";
import { isStill } from "./turn";
import { buildCurve, stretch, type Curve, type CurveName } from "@/lib/penCurves";

/** One pass of the pen: the stretch of its curve from `tail` to `head`. */
type Trace = { curve: Curve; path: SVGPathElement; head: number; tail: number; isGrowing: boolean };

const linkOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("a[data-curve]") : null);

/** The letter each curve comes out of, and which of its feet. */
const FOOT: Record<CurveName, { letter: string; side: "left" | "right" }> = {
  loops: { letter: "A", side: "right" }, // Email
  eight: { letter: "H", side: "left" }, // GitHub
  spiral: { letter: "K", side: "right" }, // LinkedIn
};

/** Where that is on the link, if it has the letter. */
function footOf(link: HTMLElement, { letter, side }: { letter: string; side: "left" | "right" }): [number, number] | undefined {
  const text = document.createTreeWalker(link, NodeFilter.SHOW_TEXT).nextNode();
  const i = text?.textContent?.toUpperCase().indexOf(letter) ?? -1;
  const pen = document.createElement("canvas").getContext("2d");
  if (!text || i < 0 || !pen) return;
  const range = document.createRange();
  range.setStart(text, i);
  range.setEnd(text, i + 1);
  const { left, top } = range.getBoundingClientRect();
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(link);
  pen.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  const { actualBoundingBoxLeft, actualBoundingBoxRight, fontBoundingBoxAscent } = pen.measureText(letter);
  return [side === "left" ? left - actualBoundingBoxLeft : left + actualBoundingBoxRight, top + fontBoundingBoxAscent];
}

/**
 * Pointing at a contact link (links.tsx) draws its curve in red pen, out from
 * the foot of one of its letters: it grows while you're there, then keeps its
 * length and slides along until it's off the page. Over everything on it.
 * Not on touch screens, where a tap just opens the link.
 */
export function PenCurves() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const page = svg.current;
    if (!page) return;
    const still = isStill();
    let traces: Trace[] = [];
    let frame = 0;
    let last = 0;

    const draw = ({ curve, path, head, tail }: Trace) => path.setAttribute("d", stretch(curve, tail, Math.min(head, curve.length)));

    const tick = (now: number) => {
      // Real time, so slow frames don't slow the pen (capped, for a tab coming back).
      const seconds = Math.min(0.5, (now - last) / 1000);
      last = now;
      traces = traces.filter((trace) => {
        const move = trace.curve.speed * seconds;
        trace.head += move;
        if (!trace.isGrowing) trace.tail += move;
        const isOnPage = trace.tail < trace.curve.length;
        if (isOnPage) draw(trace);
        else trace.path.remove();
        return isOnPage;
      });
      frame = traces.length ? requestAnimationFrame(tick) : 0;
    };

    const stop = () => {
      traces.forEach((trace) => (trace.isGrowing = false));
      if (!still) return;
      traces.forEach((trace) => trace.path.remove());
      traces = [];
    };

    const start = (link: HTMLElement) => {
      stop();
      const row = link.parentElement!.getBoundingClientRect();
      const { left, width } = link.getBoundingClientRect();
      const origin = page.getBoundingClientRect();
      const name = link.dataset.curve as CurveName;
      const [x, y] = footOf(link, FOOT[name]) ?? [left + width / 2, row.bottom];
      const curve = buildCurve(name, [x - origin.left, y - origin.top], {
        // The row is six squares wide.
        unit: row.width / 12,
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
      });
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      page.append(path);
      // With reduced motion, a stretch of it is simply there until you leave.
      const trace = { curve, path, head: still ? curve.length / 3 : 0, tail: 0, isGrowing: true };
      traces.push(trace);
      draw(trace);
      if (!frame && !still) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onOver = (event: PointerEvent) => {
      const link = linkOf(event.target);
      if (event.pointerType !== "touch" && link && link !== linkOf(event.relatedTarget)) start(link);
    };
    const onOut = (event: PointerEvent) => {
      const link = linkOf(event.target);
      if (link && link !== linkOf(event.relatedTarget)) stop();
    };
    // From the keyboard; a click focuses the link too, but already drew.
    const onFocus = (event: FocusEvent) => {
      const link = linkOf(event.target);
      if (link?.matches(":focus-visible")) start(link);
    };
    const onBlur = (event: FocusEvent) => {
      if (linkOf(event.target)) stop();
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      cancelAnimationFrame(frame);
      traces.forEach((trace) => trace.path.remove());
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, []);

  return <svg ref={svg} className="pen-curves" aria-hidden="true" />;
}
