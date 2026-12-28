import { useEffect, type RefObject } from "react";

/** As far as the page can be pulled, in px. */
const LIMIT = 160;

/**
 * Scrolling past the top or bottom of the title page. The browser's own bounce
 * shows a plain color there, so it's off (globals.css, overscroll-behavior)
 * and this one pulls the page itself, whose crossword carries on past the
 * edge, then lets it spring back. Sets --pull on the element.
 */
export function useStretch(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = ref.current?.closest<HTMLElement>(".title-page");
    if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pulled = 0; // by the hand
    let shown = 0; // on screen, following it
    let held = false;
    let finger = 0;
    let frame = 0;

    const step = () => {
      if (!held) pulled *= 0.88;
      // The further it's pulled, the harder it pulls back.
      const goal = (LIMIT * pulled) / (Math.abs(pulled) + LIMIT);
      shown += (goal - shown) * 0.3;
      const resting = !held && Math.abs(pulled) < 0.5 && Math.abs(shown) < 0.5;
      if (resting) pulled = shown = 0;
      page.style.setProperty("--pull", `${shown.toFixed(1)}px`);
      frame = resting ? 0 : requestAnimationFrame(step);
    };
    /** `by` > 0 pulls the page down, from its top; < 0 pulls it up, from its bottom. */
    const pull = (by: number) => {
      const atTop = window.scrollY <= 0;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (!(by > 0 ? atTop : atBottom)) return;
      pulled += by;
      if (!frame) frame = requestAnimationFrame(step);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return; // pinching to zoom
      pull(-event.deltaY * (event.deltaMode === 1 ? 16 : 1) * 0.5);
    };
    const onTouchStart = (event: TouchEvent) => {
      held = event.touches.length === 1;
      finger = event.touches[0].clientY;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!held) return;
      const y = event.touches[0].clientY;
      pull(y - finger);
      finger = y;
    };
    const onTouchEnd = () => {
      held = false;
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [ref]);
}
