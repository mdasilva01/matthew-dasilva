/**
 * Single source of truth for the site's colors. Every value lives as a CSS
 * custom property on :root (set in globals.css); canvas code reads them
 * through getTheme(), since it can't use CSS directly.
 */

export type Theme = {
  paper: string;
  paperRaised: string;
  ink: string;
  inkSoft: string;
  accent: string;
  rust: string;
  line: string;
  /** Border color on the /lab page. */
  bezel: string;
  /** Color of the tiles' red side. */
  triColor: string;
  /** Target piece size, in px. */
  triSize: number;
  /** 0-1: how random the cuts and piece sizes are. */
  triVariety: number;
  waveBg: string;
  waveA: string;
  waveB: string;
  waveLayers: number;
};

const FIELDS: { key: keyof Theme; cssVar: string; kind: "color" | "number" }[] = [
  { key: "paper", cssVar: "--paper", kind: "color" },
  { key: "paperRaised", cssVar: "--paper-raised", kind: "color" },
  { key: "ink", cssVar: "--ink", kind: "color" },
  { key: "inkSoft", cssVar: "--ink-soft", kind: "color" },
  { key: "accent", cssVar: "--accent", kind: "color" },
  { key: "rust", cssVar: "--rust", kind: "color" },
  { key: "line", cssVar: "--line", kind: "color" },
  { key: "bezel", cssVar: "--bezel", kind: "color" },
  { key: "triColor", cssVar: "--tri-color", kind: "color" },
  { key: "triSize", cssVar: "--tri-size", kind: "number" },
  { key: "triVariety", cssVar: "--tri-variety", kind: "number" },
  { key: "waveBg", cssVar: "--wave-bg", kind: "color" },
  { key: "waveA", cssVar: "--wave-a", kind: "color" },
  { key: "waveB", cssVar: "--wave-b", kind: "color" },
  { key: "waveLayers", cssVar: "--wave-layers", kind: "number" },
];

let cache: Theme | null = null;

export function getTheme(): Theme {
  if (cache) return cache;
  const style = getComputedStyle(document.documentElement);
  const out: Record<string, string | number> = {};
  for (const f of FIELDS) {
    const raw = style.getPropertyValue(f.cssVar).trim();
    out[f.key] = f.kind === "number" ? Number(raw) || 0 : raw;
  }
  cache = out as Theme;
  return cache;
}
