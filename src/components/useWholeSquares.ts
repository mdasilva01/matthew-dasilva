import { useEffect, useRef } from "react";
import { shapeNow } from "./useTurning";

/** For a sheet whose height depends on what's in it: rounds it up to end on one of the crossword's lines. */
export function useWholeSquares() {
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outer = sheet.current;
    const inner = outer?.firstElementChild;
    if (!outer || !inner) return;
    const fit = () => {
      const step = (outer.offsetWidth - 2) / (shapeNow() === "narrow" ? 8 : 17);
      outer.style.height = `${Math.ceil((inner.getBoundingClientRect().height + 1) / step) * step + 2}px`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(inner);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);
  return sheet;
}
