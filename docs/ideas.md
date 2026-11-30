# Ideas for the personal site

A running list for the personal site (this repo). Sketches, not decisions.

**Who it's for:** data science and ML teams (Spotify first), and anyone curious. A reviewer should leave knowing three things: you build real ML, you measure things properly, and you make things nobody else would (synths, puzzles).

## Where it is now

- **Look (being replaced):** industrial. Rusted triangle plates that flip to brushed steel as you scroll (`components/canvas/TriangleField.tsx`, over `WaveField.tsx`), the name cut into the plates, and a spec-sheet card on top ("UNIT 01 · M. DASILVA · REV 2026", barcode, "§1 Projects").
- **Content:** all placeholders (`src/lib/content.ts`): bio, three projects, skills and interests that aren't real yet.
- **Feel so far:** not loved yet. Keep what's good about it (the flipping tiles, the card riding over a moving field, the care in the details); rethink the rust and metal.

## Theme directions

Not leaf-themed (that's Foliage's world), but it can share Foliage's handmade, playful feel. Each one below keeps the flipping-tile idea in some form.

1. **The grid (crossword).** The site is built like a crossword: black and white squares, the name filled in as answers, section titles as clue numbers ("14 Across: Projects"). The tiles flip to letters as you scroll. Ties straight into the Puzzles section and your puzzle editing. Clean, typographic, very you.
2. **Signal.** A dark instrument screen: oscilloscope traces, a spectrogram scrolling behind the card, phosphor green or amber. Ties together Foliage, the radar internship and audio ML. Risk: "hacker terminal" cliché if overdone.
3. **Graph paper notebook.** Off-white grid paper, ink, margin notes and hand-drawn diagrams (a plotted function, a graph's nodes). Fits maths and teaching; warm and readable. The tiles could be paper squares that fold.
4. **Liner notes.** The site as a record sleeve: a tracklist for projects, credits for the bio, a "side B" for puzzles and music. Ties to radio and producing. Risk: cute but harder to scan for a recruiter.

**Chosen: the grid plus the notebook,** a puzzle-maker's notebook. The theme and content for the home page are worked out in [home-page.md](home-page.md).

## Content plan

- **Bio:** Brown Math-CS, ML engineer, music producer building tools where those meet. Brown Student Radio (curating a weekly show) is worth a mention.
- **Projects (about 5, in this order):**
  1. **Foliage:** live link, play it in the browser; later "Describe a sound" and its write-up.
  2. **NYC subway forecasting (ST-GCN):** messy multi-source data, station matching by distance, MAE ≈ 0.08. A map of the 426 stations as the picture.
  3. **Radar signal ML (STR internship):** only what STR allows: the problem, the approach at a high level, –19 dB → +5.6 dB.
  4. **Transformer translation from scratch, plus the LoRA final project designed as a TA.**
  5. **The trajectory-to-cam pipeline (decided):** a drawn path becomes a 3D-printed cam.
- **KL Convergence:** in the bio as the current role, not a project (client work).
- **Leave off:** intro course projects, systems class projects, tutoring details, high school activities.
- **Each project:** a one-line hook, what you did, one number, one picture, links (demo, code if it's yours to share, write-up). No public code from Brown course assignments.
- **Interests (real):** music production, radio DJing, writing crosswords, FKA twigs, nature walks, spreadsheets.
- **Writing:** a spot for write-ups, starting with "Describe a sound" (the judge test, the listening test, what worked and what didn't).
- **Resume PDF and contact / GitHub links.**

## Puzzles section

Play the puzzles you've made, on the site.

- **Which:** 3 big crosswords (of the 4), 3 minis, and 3 word-grouping puzzles.
- **Grouping puzzles:** the 16-words-into-4-groups mechanic, but under your own name and look, not "Connections" or the NYT's colours. Name ideas: "Four Fours", "Bundles". Rules: pick 4 and submit, 4 lives, a "one away" hint, shuffle, solved groups lock in with their name, difficulty shown your own way.
- **Crossword player (built here, matching the site):** click a square to select it (again to switch Across and Down), type, Backspace, arrows and Tab, the current clue highlighted, check and reveal (square, word, puzzle), a timer, progress saved in the browser, a finish moment (tiles flipping).
- **Phones:** tap-friendly grid and an on-screen letter keyboard, so the phone's keyboard doesn't cover the grid.
- **Data:** one JSON file per puzzle. Crosswords converted from Crosserville exports (`.puz` or `.ipuz`); grouping puzzles written by hand: `{ title, groups: [{ name, words: [4], level }] }`.
- **Rights:** puzzles first published in the Brown Political Review: check with them, or at least credit "Originally published in the Brown Political Review".
- **Maybe:** opt-in, anonymous solve stats ("hardest clues", average times). A small data-science touch that fits.
- **Needed from you:** the chosen puzzles exported from Crosserville, and each grouping puzzle's groups, words and order of difficulty.
- **Build order:** crossword player first (bigger), then the grouping player.

## Fixes and to-dos

- ~~Crash on a hidden tab~~: gone with the triangle field (removed in the notebook redesign).
- Fill in what's still marked TODO in `src/lib/content.ts` (links, the photo, years, the KL Convergence line).
- The README is still create-next-app's.
