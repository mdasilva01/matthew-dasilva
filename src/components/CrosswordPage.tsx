import type { ReactNode } from "react";
import { PenCurves } from "./PenCurves";

/** What every page is made on, the title page and the rest (`isInner`): the crossword from edge to edge, and the red pen over it. */
export function CrosswordPage({ isInner = false, children }: { isInner?: boolean; children: ReactNode }) {
  return (
    <main className={`title-page${isInner ? " is-inner" : ""}`}>
      {/* Without JavaScript nothing turns over, so show it all. */}
      <noscript>
        <style>{".tiles-real { opacity: 1 !important; pointer-events: auto !important } .paper-player iframe { opacity: 1 !important } .xw .square-face { visibility: visible !important }"}</style>
      </noscript>
      <PenCurves />
      {children}
    </main>
  );
}
