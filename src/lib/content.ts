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
  skip: text("Everywhere", "Skip link"),
  backToTitle: text("Everywhere", "Back to title page"),
  backToPuzzles: text("Everywhere", "Back to puzzles"),
  backToProjects: text("Everywhere", "Back to projects"),
  missing: { title: text("Everywhere", "Missing page, title"), note: text("Everywhere", "Missing page, note") },
};

/**
 * The title page is one crossword: the name and every page's answer,
 * interlocking. The words are always in the same places (Matthew's pick,
 * December 29, 2026); only the black squares around them are new on each load
 * (lib/pattern.ts). Rows and columns count from 0 at the top left of the grid.
 * Words with an `href` are pages; MATTHEW and DASILVA are the name. Numbers are
 * worked out from the layout, as in a real crossword (gridNumbers below).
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
  narrow: { rows: 14, cols: 11 },
};
export type Shape = keyof typeof SHAPES;

export const gridWords: GridWord[] = [
  { answer: "PROJECTS", row: 3, col: 0, direction: "Across", clue: text("Clues", "PROJECTS"), href: "/projects" },
  { answer: "RESUME", row: 8, col: 8, direction: "Across", clue: text("Clues", "RESUME"), href: "/resume" },
  { answer: "DASILVA", row: 6, col: 3, direction: "Down" },
  { answer: "MATTHEW", row: 7, col: 2, direction: "Across" },
  { answer: "WRITING", row: 7, col: 8, direction: "Down", clue: text("Clues", "WRITING"), href: "/writing" },
  { answer: "MUSIC", row: 8, col: 12, direction: "Down", clue: text("Clues", "MUSIC"), href: "/music" },
  { answer: "PUZZLES", row: 3, col: 0, direction: "Down", clue: text("Clues", "PUZZLES"), href: "/puzzles" },
  { answer: "TEACHING", row: 3, col: 6, direction: "Down", clue: text("Clues", "TEACHING"), href: "/teaching" },
  { answer: "ABOUT", row: 5, col: 6, direction: "Across", clue: text("Clues", "ABOUT"), href: "/about" },
];

/** Where the words are on each shape of screen. Narrow ones have the same crossword turned on its side: rows for columns, down for across. */
export const wordsOn: Record<Shape, GridWord[]> = {
  wide: gridWords,
  narrow: gridWords.map((word) => ({ ...word, row: word.col, col: word.row - Math.min(...gridWords.map(({ row }) => row)), direction: word.direction === "Across" ? "Down" : "Across" })),
};

/** A square's key: "row,col". */
export const keyOf = ({ row, col }: { row: number; col: number }) => String([row, col]);

export function cellsOf(word: GridWord): [number, number][] {
  return [...word.answer].map((_, i) => (word.direction === "Across" ? [word.row, word.col + i] : [word.row + i, word.col]));
}

/**
 * The black squares: the one just before and just after every word, which is
 * what ends a word in a real crossword. Some fall just outside the grid, on
 * the page's background (lib/field.ts).
 */
export function blockCells(words: GridWord[]): [number, number][] {
  const letters = new Set(words.flatMap(cellsOf).map(String));
  const blocks = new Map<string, [number, number]>();
  for (const word of words) {
    const [dr, dc] = word.direction === "Across" ? [0, 1] : [1, 0];
    for (const k of [-1, word.answer.length]) {
      const [r, c] = [word.row + dr * k, word.col + dc * k];
      if (!letters.has(String([r, c]))) blocks.set(String([r, c]), [r, c]);
    }
  }
  return [...blocks.values()];
}

/** Crossword numbering: start squares numbered in reading order. Only the pages; the name has no clues. */
export function gridNumbers(words: GridWord[]): Map<string, number> {
  const starts = [...new Set(words.filter((w) => w.href).map((w) => keyOf(w)))].sort((a, b) => {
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
  return { ...word, number: gridNumbers(words).get(keyOf(word))! };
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
  /** What the circle opens: the thing itself, or where the number comes from. */
  numberHref: string;
  tags: string[];
  /** A picture, and the part of it to show (a CSS background-position). */
  /** `labels`: words over a picture in three parts, the left half and then the right one's top and bottom. */
  image: { src: string; position: string; labels?: string[] };
  /** Each opens in a new tab: a poster, a demo, the code. `isPageOnly`: left off its card. */
  links: { label: string; href: string; isPageOnly?: boolean }[];
  /** Its own page, /projects/<slug>. Without one it's only a card. */
  page?: ProjectPage;
};

/** What every project page says, in the order it's read; its figure is in components/figures. */
export type ProjectPage = {
  lead: string;
  /** Who it was made with; "" if nobody. */
  madeWith: string;
  problem: ProjectSection;
  /** Whose idea it builds on, linked under the problem. */
  paper?: { label: string; href: string };
  /** Subway: what the month on its map shows. */
  storm?: ProjectSection;
  /** Numbered steps. */
  built: ProjectSection;
  figure: { title: string; note: string; labels: string[]; slider: string; sounds?: string[] };
  result: ProjectSection;
  /** Under the result: a video or a picture. */
  video?: { src: string; poster: string; alt: string };
  picture?: { src: string; alt: string };
  next: ProjectSection;
};
export type ProjectSection = { title: string; lines: string[] };

/** A section of a project's page in copy.html: its title, and its lines. */
const section = (page: string, heading: string): ProjectSection => ({ title: text(page, `${heading}, title`), lines: lines(page, heading) });

/** A project page's words, from its section of copy.html. */
const projectPage = (page: string): ProjectPage => ({
  lead: text(page, "Opening line"),
  madeWith: text(page, "Made with"),
  problem: section(page, "Problem"),
  built: section(page, "Built"),
  figure: { title: text(page, "Figure, title"), note: text(page, "Figure, note"), labels: lines(page, "Figure, labels"), slider: text(page, "Figure, slider") },
  result: section(page, "Result"),
  next: section(page, "Next"),
});

const foliagePage = projectPage("Foliage page");

/** The link from a card to its project's page. */
export const projectPageLink = text("Projects", "Page link");

export const projects: Project[] = [
  {
    slug: "foliage",
    title: text("Projects", "Foliage, title"),
    year: "2026",
    hook: text("Projects", "Foliage, paragraph"),
    number: text("Projects", "Foliage, circled"),
    numberNote: text("Projects", "Foliage, note"),
    numberHref: "https://github.com/mdasilva01/synth-maker/tree/main/data/flow",
    tags: ["PyTorch", "Flow matching", "Web Audio", "DSP", "React"],
    // The app's oscilloscope during a Chaos roll: its real trace, cropped.
    image: { src: "/foliage/scope.svg", position: "center" },
    links: [
      { label: text("Projects", "Demo link"), href: "https://www.synthetic-foliage.com/" },
      { label: text("Projects", "Code link"), href: "https://github.com/mdasilva01/synth-maker" },
    ],
    page: {
      ...foliagePage,
      figure: { ...foliagePage.figure, sounds: lines("Foliage page", "Figure, sounds") },
      picture: { src: "/foliage/app.jpg", alt: text("Foliage page", "Result, picture description") },
    },
  },
  {
    slug: "subway",
    title: text("Projects", "Subway, title"),
    year: "2025–26",
    hook: text("Projects", "Subway, paragraph"),
    number: text("Projects", "Subway, circled"),
    numberNote: text("Projects", "Subway, note"),
    numberHref: "https://github.com/mdasilva01/NYC-Subway-Pedestrian-Flow/tree/small-model/small_model",
    tags: ["Graph neural nets", "Forecasting", "PyTorch"],
    image: { src: "/subway/map.svg", position: "50% 55%" },
    links: [
      { label: text("Projects", "Report link"), href: "/subway-report.pdf" },
      { label: text("Projects", "Team code link"), href: "https://github.com/adinpf/NYC-Subway-Pedestrian-Flow", isPageOnly: true },
      { label: text("Projects", "New model link"), href: "https://github.com/mdasilva01/NYC-Subway-Pedestrian-Flow/tree/small-model/small_model" },
    ],
    page: {
      ...projectPage("Subway page"),
      storm: { title: text("Subway page", "Storm, title"), lines: lines("Subway page", "Storm") },
      // Yu et al., "Deep spatio-temporal graph convolutional network for traffic accident prediction", Neurocomputing 423.
      paper: { label: text("Subway page", "Paper link"), href: "https://doi.org/10.1016/j.neucom.2020.09.043" },
    },
  },
  {
    slug: "cam",
    title: text("Projects", "Cam, title"),
    year: "2026",
    hook: text("Projects", "Cam, paragraph"),
    number: text("Projects", "Cam, circled"),
    numberNote: text("Projects", "Cam, note"),
    numberHref: "/cam",
    tags: ["Computational geometry", "Optimization", "Python", "CAD"],
    // The tool's "triple loop" preset, and the STL it exports for it, rendered.
    image: { src: "/cam/cam-render.jpg", position: "center" },
    links: [
      { label: text("Projects", "Demo link"), href: "/cam" },
      { label: text("Projects", "Code link"), href: "https://github.com/mdasilva01/music-box" },
    ],
    page: {
      ...projectPage("Cam page"),
      video: { src: "/cam/mechanism-demo.mp4", poster: "/cam/mechanism-poster.jpg", alt: text("Cam page", "Result, video description") },
    },
  },
  {
    slug: "radar",
    title: text("Projects", "Radar, title"),
    year: "2025",
    hook: text("Projects", "Radar, paragraph"),
    number: text("Projects", "Radar, circled"),
    numberNote: text("Projects", "Radar, note"),
    numberHref: "/str-poster.pdf",
    tags: ["PyTorch", "Signal processing", "Set transformers"],
    // From the poster, time up and frequency across: "Full Signal" on the left, then what the model split it into,
    // cluster 1 (interference, the straight line) over cluster 11 (target, the slanted one).
    image: { src: "/radar/clusters.jpg", position: "center", labels: lines("Projects", "Radar, picture labels") },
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
  ],
};

export const teaching = [
  { place: "Inspirit AI", role: text("Teaching", "Inspirit AI, role"), detail: text("Teaching", "Inspirit AI, detail") },
  { place: "Brown CS", role: text("Teaching", "Brown CS, role"), detail: text("Teaching", "Brown CS, detail") },
  { place: "Legal Outreach", role: text("Teaching", "Legal Outreach, role"), detail: text("Teaching", "Legal Outreach, detail") },
  { place: "Tutoring", role: text("Teaching", "Tutoring, role"), detail: text("Teaching", "Tutoring, detail") },
];

export const problemSets = text("Teaching", "Problem sets");

export const writing: { title: string; status: string; note: string }[] = [];

/** Shown while there's nothing in `writing`. */
export const writingSoon = text("Writing", "Soon");

export const puzzlesCopy = {
  intro: text("Puzzles", "Intro"),
  soon: text("Puzzles", "Empty shelf"),
  solved: text("Puzzles", "Solved"),
  solvedWithHelp: text("Puzzles", "Solved with help"),
  wrong: text("Puzzles", "Full but wrong"),
  credit: text("Puzzles", "Credit"),
  creditParallels: text("Puzzles", "Credit, Parallels"),
};

/** Quizzes made on JetPunk, which only play there. */
const jetpunk = "https://www.jetpunk.com/user-quizzes/231075";
const quizNames = lines("Puzzles", "Quizzes, favorites");
const quizPlays = lines("Puzzles", "Quizzes, plays");
export const quizzes = {
  title: text("Puzzles", "Quizzes, title"),
  intro: text("Puzzles", "Quizzes, line above"),
  favorites: [
    "i-can-guess-your-us-state-remake",
    "countries-with-the-letter-a-at-least-three-times-in-its-name",
    "countries-that-end-with-s",
    "countries-a-z-closest-to-an-unknown-country-6",
  ].map((slug, i) => ({ href: `${jetpunk}/${slug}`, name: quizNames[i], plays: quizPlays[i] })),
  rest: { label: text("Puzzles", "Quizzes, link to the rest"), href: "https://www.jetpunk.com/users/mattd07" },
};

export const resume = {
  intro: text("Resume", "Intro"),
  placeholder: text("Resume", "Placeholder"),
  pdf: "#", // TODO: the PDF, in public/
};
