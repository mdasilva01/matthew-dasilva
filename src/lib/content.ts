import copy from "../../copy.html";
import type { CurveName } from "./penCurves";

/**
 * Everything the site says, in one place. The wording comes from copy.html,
 * which Matthew edits; the facts and structure around it (links, years, tags,
 * the grid) are here. Links that aren't filled in yet point to "#".
 */

/** The lines under a heading in copy.html. */
function lines(section: string, heading: string): string[] {
  const found = copy[section]?.[heading];
  if (!found) throw new Error(`copy.html: can't find the heading "${heading}" in the "${section}" section. Was it renamed or deleted?`);
  return found;
}

/** The text under a heading in copy.html; "" if it was emptied. */
const text = (section: string, heading: string) => lines(section, heading).join(" ");

export const name = { first: "MATTHEW", last: "DASILVA" };

export const tagline = text("Title page", "Tagline");

// Under the tagline on the title page's card.
export const summary = lines("Title page", "Card lines");

// The About page's opening line.
export const aboutLead = text("About", "Opening line");

// One line on what's happening this month.
export const now = text("Title page", "Now line");

export const photoAlt = text("Title page", "Photo description");

export const everywhere = {
  footer: text("Everywhere", "Footer"),
  description: text("Everywhere", "Search description"),
  backToTitle: text("Everywhere", "Back to title page"),
  backToPuzzles: text("Everywhere", "Back to puzzles"),
};

/**
 * The title page is one crossword: the name and every page's answer,
 * interlocking. This is Matthew's own layout (December 2026); each load moves
 * the words to another one (lib/pattern.ts). Rows and columns count from 0 at
 * the top left of a 14 x 17 grid. Words with an `href` are pages; MATTHEW and
 * DASILVA are the name. Numbers are worked out from the layout,
 * as in a real crossword (gridNumbers below).
 */
export type GridWord = {
  answer: string;
  row: number;
  col: number;
  direction: "Across" | "Down";
  /** The name has none. */
  clue?: string;
  href?: string;
};

/** The word grid's size in squares: wide screens, and narrow ones (globals.css, 1000px). */
export const SHAPES = {
  wide: { rows: 14, cols: 17 },
  narrow: { rows: 16, cols: 10 },
};
export type Shape = keyof typeof SHAPES;

export const gridWords: GridWord[] = [
  { answer: "PROJECTS", row: 0, col: 6, direction: "Down", clue: text("Clues", "PROJECTS"), href: "/projects" },
  { answer: "RESUME", row: 1, col: 8, direction: "Down", clue: text("Clues", "RESUME"), href: "/resume" },
  { answer: "DASILVA", row: 5, col: 4, direction: "Down" },
  { answer: "MATTHEW", row: 6, col: 3, direction: "Across" },
  { answer: "WRITING", row: 6, col: 9, direction: "Down", clue: text("Clues", "WRITING"), href: "/writing" },
  { answer: "MUSIC", row: 8, col: 1, direction: "Down", clue: text("Clues", "MUSIC"), href: "/music" },
  { answer: "PUZZLES", row: 9, col: 0, direction: "Across", clue: text("Clues", "PUZZLES"), href: "/puzzles" },
  { answer: "TEACHING", row: 9, col: 9, direction: "Across", clue: text("Clues", "TEACHING"), href: "/teaching" },
  { answer: "ABOUT", row: 9, col: 11, direction: "Down", clue: text("Clues", "ABOUT"), href: "/about" },
];

export function cellsOf(word: GridWord): [number, number][] {
  return [...word.answer].map((_, i) => (word.direction === "Across" ? [word.row, word.col + i] : [word.row + i, word.col]));
}

/**
 * The black squares: the one just before and just after every word, which is
 * what ends a word in a real crossword. Some fall just outside the grid, on
 * the page's background (lib/field.ts).
 */
export function blockCells(words: GridWord[]): [number, number][] {
  const letters = new Set(words.flatMap(cellsOf).map(([r, c]) => `${r},${c}`));
  const blocks = new Map<string, [number, number]>();
  for (const word of words) {
    const [dr, dc] = word.direction === "Across" ? [0, 1] : [1, 0];
    for (const k of [-1, word.answer.length]) {
      const [r, c] = [word.row + dr * k, word.col + dc * k];
      if (!letters.has(`${r},${c}`)) blocks.set(`${r},${c}`, [r, c]);
    }
  }
  return [...blocks.values()];
}

/** Crossword numbering: start squares numbered in reading order. Only the pages; the name has no clues. */
export function gridNumbers(words: GridWord[]): Map<string, number> {
  const starts = [...new Set(words.filter((w) => w.href).map((w) => `${w.row},${w.col}`))].sort((a, b) => {
    const [ra, ca] = a.split(",").map(Number);
    const [rb, cb] = b.split(",").map(Number);
    return ra - rb || ca - cb;
  });
  return new Map(starts.map((key, i) => [key, i + 1]));
}

/** A page's word in a layout, with its number there. */
export function clueIn(words: GridWord[], href: string): GridWord & { number: number } {
  const word = words.find((item) => item.href === href);
  if (!word) throw new Error(`No clue for ${href}`);
  return { ...word, number: gridNumbers(words).get(`${word.row},${word.col}`)! };
}

/** `curve`: what pointing at it draws (PenCurves). */
export const contact: { label: string; href: string; curve: CurveName }[] = [
  { label: "Email", href: "mailto:matthewdasilva001@gmail.com", curve: "loops" },
  { label: "GitHub", href: "https://github.com/mdasilva01", curve: "eight" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/matthew-n-dasilva/", curve: "spiral" },
];

export const bio = lines("About", "Paragraphs");

export const interests = lines("About", "Also into");

export type Project = {
  slug: string;
  title: string;
  year: string;
  hook: string;
  /** The one number worth circling (or a word when a picture says it). */
  number: string;
  numberNote: string;
  tags: string[];
  sketch: "cam" | "graph" | "signal" | "synth";
  /** Each opens in a new tab: a poster, a demo, the code. */
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "foliage",
    title: text("Projects", "Foliage, title"),
    year: "2026",
    hook: text("Projects", "Foliage, paragraph"),
    number: text("Projects", "Foliage, circled"),
    numberNote: text("Projects", "Foliage, note"),
    tags: ["JavaScript", "React", "Web Audio", "DSP"],
    sketch: "synth",
  },
  {
    slug: "cam",
    title: text("Projects", "Cam, title"),
    year: "2026",
    hook: text("Projects", "Cam, paragraph"),
    number: text("Projects", "Cam, circled"),
    numberNote: text("Projects", "Cam, note"),
    tags: ["Computational geometry", "Optimization", "Python", "CAD"],
    sketch: "cam",
    links: [
      { label: text("Projects", "Demo link"), href: "/cam" },
      { label: text("Projects", "Code link"), href: "https://github.com/mdasilva01/music-box" },
    ],
  },
  {
    slug: "subway",
    title: text("Projects", "Subway, title"),
    year: "2025",
    hook: text("Projects", "Subway, paragraph"),
    number: text("Projects", "Subway, circled"),
    numberNote: text("Projects", "Subway, note"),
    tags: ["Graph neural nets", "Forecasting", "TensorFlow", "Data cleaning"],
    sketch: "graph",
    links: [
      { label: text("Projects", "Report link"), href: "/subway-report.pdf" },
      { label: text("Projects", "Code link"), href: "https://github.com/adinpf/NYC-Subway-Pedestrian-Flow" },
    ],
  },
  {
    slug: "radar",
    title: text("Projects", "Radar, title"),
    year: "2025",
    hook: text("Projects", "Radar, paragraph"),
    number: text("Projects", "Radar, circled"),
    numberNote: text("Projects", "Radar, note"),
    tags: ["PyTorch", "Signal processing", "Set transformers", "Clustering"],
    sketch: "signal",
    links: [{ label: text("Projects", "Poster link"), href: "/str-poster.pdf" }],
  },
];

// `embed`: play the link on the page, in Instagram's or SoundCloud's own player.
// `playlists`: Spotify playlists, each in Spotify's compact player.
export type MusicPiece = {
  title: string;
  role: string;
  year: string;
  note: string;
  link?: { label: string; href: string };
  embed?: "instagram" | "soundcloud";
  playlists?: { title: string; href: string }[];
};

export const music: { intro: string; pieces: MusicPiece[] } = {
  intro: text("Music", "Intro"),
  pieces: [
    {
      title: text("Music", "Trailer, title"),
      role: text("Music", "Trailer, role"),
      year: "2026",
      note: text("Music", "Trailer, note"),
      link: { label: text("Music", "Trailer, link"), href: "https://www.instagram.com/p/DXE3sk6B25z/" },
      embed: "instagram",
    },
    {
      title: text("Music", "doormatt, title"),
      role: text("Music", "doormatt, role"),
      year: "",
      note: text("Music", "doormatt, note"),
      link: { label: "More on SoundCloud", href: "https://soundcloud.com/mattd-07" },
      embed: "soundcloud",
    },
    {
      title: text("Music", "Radio, title"),
      role: text("Music", "Radio, role"),
      year: "2022–2026",
      note: text("Music", "Radio, note"),
      playlists: [
        { title: "WHO PRODUCED THIS??", href: "https://open.spotify.com/playlist/2zje173tueYG65zmZaFaU0" },
        { title: "Days of the Week", href: "https://open.spotify.com/playlist/4H6kvZXjVW59hm92l6bWuX" },
        { title: "Whiplash", href: "https://open.spotify.com/playlist/4phB6KzfcJK0So3ISXoNCE" },
      ],
    },
    { title: text("Music", "Foliage, title"), role: text("Music", "Foliage, role"), year: "2026", note: text("Music", "Foliage, note") },
  ],
};

export const teaching = [
  { place: "Inspirit AI", role: text("Teaching", "Inspirit AI, role"), detail: text("Teaching", "Inspirit AI, detail") },
  { place: "Brown CS", role: text("Teaching", "Brown CS, role"), detail: text("Teaching", "Brown CS, detail") },
  { place: "Legal Outreach", role: text("Teaching", "Legal Outreach, role"), detail: text("Teaching", "Legal Outreach, detail") },
  { place: "Tutoring", role: text("Teaching", "Tutoring, role"), detail: text("Teaching", "Tutoring, detail") },
];

export const problemSets = text("Teaching", "Problem sets");

export const writing = [
  {
    title: text("Writing", "Describe a sound, title"),
    status: text("Writing", "Describe a sound, status"),
    note: text("Writing", "Describe a sound, note"),
  },
];

export const puzzlesCopy = {
  intro: text("Puzzles", "Intro"),
  soon: text("Puzzles", "Empty shelf"),
  solved: text("Puzzles", "Solved"),
  solvedWithHelp: text("Puzzles", "Solved with help"),
  wrong: text("Puzzles", "Full but wrong"),
  credit: text("Puzzles", "Credit"),
  creditParallels: text("Puzzles", "Credit, Parallels"),
};

export const resume = {
  intro: text("Resume", "Intro"),
  placeholder: text("Resume", "Placeholder"),
  pdf: "#", // TODO: the PDF, in public/
};
