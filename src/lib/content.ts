/**
 * Everything the site says, in one place. Drafts for now (see
 * docs/home-page.md): wording to check is marked TODO, and links that
 * aren't filled in yet point to "#".
 */

export const name = { first: "MATTHEW", last: "DASILVA" };

// The name crossword's clues (1 Down is DASILVA, 2 Across is MATTHEW).
export const nameClues = {
  down: "Brown maths and CS grad, and crossword setter (7)",
  across: "Builds models, synths and puzzles (7)",
};

export const tagline = "ML engineer, maths person, crossword setter.";

// One line on what's happening this month.
export const now = "Now: teaching a synth to make the sound you describe.";

/** What hovering a clue draws on the title page's axes (GraphAxes). */
export type Graphic = "sine" | "eight" | "exponential" | "loops" | "parabola" | "stairs" | "swirl";

/** A page on the title page's clue list: its answer is the page's name. */
export type Clue = {
  number: number;
  direction: "Across" | "Down";
  clue: string;
  answer: string;
  href: string;
  graphic: Graphic;
};

export const clues: Clue[] = [
  { number: 3, direction: "Across", clue: "Things I've built", answer: "PROJECTS", href: "/projects", graphic: "eight" },
  { number: 5, direction: "Across", clue: "Problems I set", answer: "TEACHING", href: "/teaching", graphic: "parabola" },
  { number: 7, direction: "Across", clue: "One page, the whole story", answer: "RESUME", href: "/resume", graphic: "exponential" },
  { number: 9, direction: "Across", clue: "Who's this?", answer: "ABOUT", href: "/about", graphic: "swirl" },
  { number: 4, direction: "Down", clue: "Sounds and scores", answer: "MUSIC", href: "/music", graphic: "sine" },
  { number: 6, direction: "Down", clue: "Grids and groups to solve", answer: "PUZZLES", href: "/puzzles", graphic: "stairs" },
  { number: 8, direction: "Down", clue: "Notes and write-ups", answer: "WRITING", href: "/writing", graphic: "loops" },
];

export function clueFor(href: string): Clue {
  const clue = clues.find((item) => item.href === href);
  if (!clue) throw new Error(`No clue for ${href}`);
  return clue;
}

export const contact = [
  { label: "Email", href: "mailto:matthewdasilva001@gmail.com" },
  { label: "GitHub", href: "https://github.com/mdasilva01" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/matthew-n-dasilva/" },
  { label: "Resume (PDF)", href: "#" }, // TODO: the PDF, in public/
];

export const bio = [
  "I'm an ML engineer at KL Convergence, building models that predict costs for warehouse storage. (TODO: how to describe this publicly.)",
  "I studied maths and computer science at Brown, where I TA'd NLP, ran Brown Student Radio's archive, and wrote the Brown Political Review's crosswords.",
  "I make music as doormatt, including the score for the Ivy Film Festival trailer, and lately I've been building Foliage, a synth in the browser, and teaching it to make the sound you describe.",
];

export const interests = [
  "Music production",
  "Radio DJing",
  "Writing crosswords",
  "FKA twigs",
  "Nature walks",
  "Spreadsheets that do too much",
];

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
    title: "Foliage",
    year: "2026",
    hook: "A synth in the browser that grows sounds from simple parts, with a seeded randomizer that never makes the same sound twice (unless you ask).",
    number: "Play it",
    numberNote: "live in the browser",
    tags: ["JavaScript", "React", "Web Audio", "DSP"],
    sketch: "synth",
  },
  {
    slug: "cam",
    title: "Trajectory to cam",
    year: "2026",
    hook: "Draw any closed path, and get a 3D-printable cam whose follower traces it: splines, optimization and a full export pipeline to STL.",
    number: "Try it",
    numberNote: "draw a path, print a cam",
    tags: ["Computational geometry", "Optimization", "Python", "CAD"],
    sketch: "cam",
    links: [
      { label: "Try it", href: "/cam" },
      { label: "Code", href: "https://github.com/mdasilva01/music-box" },
    ],
  },
  {
    slug: "subway",
    title: "NYC subway forecasting",
    year: "2025",
    hook: "Predicting next-hour ridership at all 426 stations with a spatio-temporal graph network, built from turnstile, route, weather and ridership data that didn't line up until we made it. With Adin Pepper Fox and Christopher Parvankin.",
    number: "0.087",
    numberNote: "MAE on unseen 2024 (normalized)",
    tags: ["Graph neural nets", "Forecasting", "TensorFlow", "Data cleaning"],
    sketch: "graph",
    links: [
      { label: "Read the report", href: "/subway-report.pdf" },
      { label: "Code", href: "https://github.com/adinpf/NYC-Subway-Pedestrian-Flow" },
    ],
  },
  {
    slug: "radar",
    title: "Radar signal separation",
    year: "2025",
    hook: "At Systems & Technology Research: matching pursuit breaks a radar signal into atoms, and my model groups them into clusters and labels each one target or interference. Conditional convolutions, a set transformer and a Gaussian mixture, trained end to end.",
    number: "+24.6 dB",
    numberNote: "SIR, –19 → +5.6",
    tags: ["PyTorch", "Signal processing", "Set transformers", "Clustering"],
    sketch: "signal",
    links: [{ label: "See the poster", href: "/str-poster.pdf" }],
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
  intro: "I make music as doormatt, and this past year I wrote the score for the Ivy Film Festival trailer.",
  pieces: [
    {
      title: "Ivy Film Festival 2026 trailer",
      role: "Original score",
      year: "2026",
      note: "The trailer for the festival's 2026 Official Selection.",
      link: { label: "Watch on Instagram", href: "https://www.instagram.com/p/DXE3sk6B25z/" },
      embed: "instagram",
    },
    {
      title: "doormatt",
      role: "Producer · my own tracks",
      year: "",
      note: "Songs I make on my own.",
      link: { label: "More on SoundCloud", href: "https://soundcloud.com/mattd-07" },
      embed: "soundcloud",
    },
    {
      title: "Brown Student Radio",
      role: "Weekly show and playlists",
      year: "2022–2026",
      note: "A few of the playlists from my show.",
      playlists: [
        { title: "WHO PRODUCED THIS??", href: "https://open.spotify.com/playlist/2zje173tueYG65zmZaFaU0" },
        { title: "Days of the Week", href: "https://open.spotify.com/playlist/4H6kvZXjVW59hm92l6bWuX" },
        { title: "Whiplash", href: "https://open.spotify.com/playlist/4phB6KzfcJK0So3ISXoNCE" },
      ],
    },
    { title: "Foliage", role: "Synth, in the browser", year: "2026", note: "Play it, and a few sounds made with it." },
  ],
};

export const teaching = [
  { place: "Inspirit AI", role: "AI instructor", detail: "Machine learning for high schoolers, project by project." },
  { place: "Brown CS", role: "Teaching assistant, NLP", detail: "Office hours, grading, and a LoRA final project I designed." },
  { place: "Legal Outreach", role: "SAT maths teacher", detail: "A class whose maths scores rose 80 points on average." },
  { place: "Tutoring", role: "Since 2020", detail: "About twenty students, grades 1 to 12." },
];

export const writing = [
  { title: "Describe a sound", status: "In progress", note: "Teaching a synth to make the sound you describe, and measuring how well it listens." },
];

export const puzzles = {
  crosswords: ["Big crossword 1", "Big crossword 2", "Big crossword 3"],
  minis: ["Mini 1", "Mini 2", "Mini 3"],
  groups: ["Groups 1", "Groups 2", "Groups 3"],
};
