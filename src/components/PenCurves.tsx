"use client";

import { useEffect, useRef } from "react";
import { buildCurve, stretch, type Curve, type CurveName } from "@/lib/penCurves";

/** One pass of the pen: the stretch of its curve from `tail` to `head`. */
type Trace = { curve: Curve; path: SVGPathElement; head: number; tail: number; isGrowing: boolean };

const linkOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("a[data-curve]") : null);

/**
 * Pointing at a contact link (CluePanel) draws its curve in red pen, out from
 * under the link: it grows while you're there, then keeps its length and
 * slides along until it's off the page. Under paper, over the crossword's white
 * squares and lost under its black ones, except LinkedIn's spiral, which goes
 * over both (globals.css, .pen-curves).
 * Not on touch screens, where a tap just opens the link.
 */
export function PenCurves() {
  const svg = useRef<SVGSVGElement>(null);
  const overBlack = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const page = svg.current;
    if (!page) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      if (!isStill) return;
      traces.forEach((trace) => trace.path.remove());
      traces = [];
    };

    const start = (link: HTMLElement) => {
      stop();
      const row = link.parentElement!.getBoundingClientRect();
      const { left, width } = link.getBoundingClientRect();
      const origin = page.getBoundingClientRect();
      const name = link.dataset.curve as CurveName;
      const curve = buildCurve(name, [left + width / 2 - origin.left, row.bottom - origin.top], {
        // The row is six squares wide.
        unit: row.width / 12,
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
      });
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      (name === "spiral" ? overBlack.current! : page).append(path);
      // With reduced motion, a stretch of it is simply there until you leave.
      const trace = { curve, path, head: isStill ? curve.length / 3 : 0, tail: 0, isGrowing: true };
      traces.push(trace);
      draw(trace);
      if (!frame && !isStill) {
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

  return (
    <>
      <svg ref={svg} className="pen-curves" aria-hidden="true" />
      <svg ref={overBlack} className="pen-curves is-over-black" aria-hidden="true" />
    </>
  );
}
