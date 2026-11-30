# Ideas for the personal site

A running list for the personal site (this repo). Sketches, not decisions.

**Who it's for:** data science and ML teams (Spotify first), and anyone curious. A reviewer should leave knowing three things: you build real ML, you measure things properly, and you make things nobody else would (synths, puzzles).

## Next time, in order

1. **Phones get the graphics.** There's no hover on a touch screen, so on a phone nobody sees a curve. Play a clue's graphic once when it scrolls into view (or let one draw slowly on its own every so often). Many first looks happen on phones.
2. **Real content** (everything marked TODO in `src/lib/content.ts`):
   - the photo (title page and About);
   - email, GitHub, LinkedIn and the resume PDF;
   - the years for the cam and subway projects;
   - how to describe the KL Convergence work publicly;
   - whether STR allows the radar project;
   - a Brown Student Radio playlist or two.
3. **Depth first, range second** (so it reads as a specialist who's interesting, not a jack of all trades):
   - **One through-line,** in the tagline and About: e.g. "I build ML for messy, human signals: radar, language, sound."
   - **Clue order and weight:** Projects first; Projects and Writing feel like the main event (longer, more serious pages); Music, Puzzles and Teaching lighter.
   - **About ties it together:** a short "why": music and puzzles for the same reason as ML, finding structure in things people make.
4. **Project pages:** each card opens its own page: the problem, what you did, results with the number, what you'd do next, links. A reviewer should be able to read one in two minutes. Foliage links to the live synth.
5. **Puzzles:** build the crossword player, then the grouping player (see below). Needs the Crosserville exports first.
6. **Teaching page:** the problem sets (only ones that are yours to share), maybe one worked example with red-pen notes.
7. **Resume page:** the web version of the one-page DS/ML resume, from the same content as the PDF.
8. **Before launch:** fast first load, keyboard navigation, screen-reader labels, a phone pass, a real README, then push and deploy.
9. **Later:** "Describe a sound" write-up on Writing, once the Foliage ML work has results; dark mode as a blueprint.

## Where it is now

- **Look:** a puzzle-maker's notebook (decided and built; design notes in [home-page.md](home-page.md)): graph paper, ink, crossword squares, red pen.
- **Title page:** the name as a crossword (DASILVA down, MATTHEW across, squares flipping in), a taped photo spot, the tagline and a "Now" line, and a clue-list index whose answers open the pages.
- **Axes and hover graphics:** unlabelled x and y axes crossing at the page's centre. Hovering a clue (its text and squares only) draws its curve in red pen (`lib/hoverGraphics.ts`): Projects figure-eights, Music sine, Resume eˣ, Teaching parabola, Puzzles stairs, Writing loops, About a swirl. Each hover is a new trace, as long as the hover lasted, keeping that length as it moves; every one leaves the page 10 s after the hover ends.
- **Pages:** Projects (cards with pencil sketches and red-pen circled numbers), Music (the Ivy Film Festival trailer and doormatt's SoundCloud, both playing on the page), Puzzles, Writing, Teaching, Resume and About: drafts, with TODOs where your input is needed.
- **The old industrial theme** is kept in a git stash ("Industrial theme…") in case it's ever wanted.

## Content notes

- **Projects (in this order):** Foliage; NYC subway forecasting (ST-GCN, MAE ≈ 0.08, a map of the 426 stations as the picture); radar signal ML at STR (–19 dB → +5.6 dB, only what STR allows); Transformer from scratch plus the LoRA project designed as a TA; the trajectory-to-cam pipeline.
- **KL Convergence:** in the bio as the current role, not a project (client work).
- **Leave off:** intro course projects, systems class projects, tutoring details, high school activities. No public code from Brown course assignments.
- **Music:** credited as doormatt (lowercase, always).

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
