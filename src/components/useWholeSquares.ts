import { useEffect, useRef } from "react";
import { shapeNow } from "./turn";
import { SHAPES } from "@/lib/content";

/** For a sheet whose height depends on what's in it: rounds it up to end on one of the crossword's lines. */
export function useWholeSquares() {
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outer = sheet.current;
    const inner = outer?.firstElementChild;
    if (!outer || !inner) return;
    const fit = () => {
      const step = (outer.offsetWidth - 2) / SHAPES[shapeNow()].cols;
      outer.style.height = `${Math.ceil((inner.getBoundingClientRect().height + 1) / step) * step + 2}px`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(inner);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);
  return sheet;
}
