import type { ReactNode } from "react";
import type { ProjectPage } from "@/lib/content";

/** `isCopy`: for the squares that turn. */
export type FigureProps = ProjectPage["figure"] & { isCopy?: boolean };
export type Point = [x: number, y: number];

/** The sheet every project's figure is on: its title, the figure, and a note in red pen. */
export function Figure({ title, note, className, children }: { title: string; note: string; className: string; children: ReactNode }) {
  return (
    <section className={`paper figure ${className}`}>
      <h2>{title}</h2>
      {children}
      <p className="hand">{note}</p>
    </section>
  );
}

/** SVG path data for a line through these points. */
export const pathOf = (points: Point[], isClosed = false) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (isClosed ? " Z" : "");

const icons = {
  play: "M 2.5 1.5 L 8.5 5 L 2.5 8.5 Z",
  pause: "M 2 2 H 4.2 V 8 H 2 Z M 5.8 2 H 8 V 8 H 5.8 Z",
  stop: "M 2 2 H 8 V 8 H 2 Z",
};

/** A square of the crossword's own size to press, showing what pressing it does. */
export function PlayButton({ icon, label, onClick, isShown = false, disabled }: { icon: keyof typeof icons; label: string; onClick: () => void; isShown?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={`play-button${isShown ? " is-shown" : ""}`} aria-label={label} onClick={onClick} disabled={disabled}>
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <path d={icons[icon]} />
      </svg>
    </button>
  );
}
