# Ideas for the personal site

A running list for the personal site (this repo). Sketches, not decisions.

**Who it's for:** data science and ML teams (Spotify first), and anyone curious. A reviewer should leave knowing three things: you build real ML, you measure things properly, and you make things nobody else would (synths, puzzles).

## Next time, in order

1. **Phones get the graphics.** There's no hover on a touch screen, so on a phone nobody sees a curve. Play a clue's graphic once when it scrolls into view (or let one draw slowly on its own every so often). Many first looks happen on phones.
2. **Real content still missing** (marked TODO in `src/lib/content.ts`):
   - the resume PDF (into `public/`);
   - how to describe the KL Convergence work publicly (the bio still shows a TODO note);
   - the live Foliage link, once the synth is published (Vercel), for the Projects and Music cards.
3. **Depth first, range second** (so it reads as a specialist who's interesting, not a jack of all trades):
   - **One through-line,** in the tagline and About: e.g. "I build ML for messy, human signals: radar, language, sound."
   - **Clue order and weight:** Projects first; Projects and Writing feel like the main event (longer, more serious pages); Music, Puzzles and Teaching lighter.
   - **About ties it together:** a short "why": music and puzzles for the same reason as ML, finding structure in things people make.
4. **Project pages:** each card opens its own page: the problem, what you did, results with the number, what you'd do next, links. A reviewer should be able to read one in two minutes. Foliage links to the live synth.
5. **Puzzles:** build the crossword player, then the grouping player (see below). Needs the Crosserville exports first.
6. **Teaching page:** the problem sets (only ones that are yours to share), maybe one worked example with red-pen notes.
7. **Resume page:** the web version of the one-page DS/ML resume, from the same content as the PDF.
8. **Before launch:** fast first load, keyboard navigation, screen-reader labels, a phone pass, a real README, then push and deploy.
9. **Later:** "Describe a sound" write-up on Writing, once the Foliage ML work has results; the subway revisit and time lapse (tabled, see below); dark mode as a blueprint.

## Where it is now

- **Look:** a puzzle-maker's notebook (decided and built; design notes in [home-page.md](home-page.md)): graph paper, ink, crossword squares, red pen.
- **Title page:** the name as a crossword (DASILVA down, MATTHEW across, squares flipping in), the photo (the pigeon one) turning over from its blank back as the name flips, then taped down, the tagline and a "Now" line, and a clue-list index whose answers open the pages.
- **Clue split:** Across is the professional side (3 Projects, 5 Teaching, 7 Resume, 9 About); Down is the made-for-fun side (4 Music, 6 Puzzles, 8 Writing).
- **Axes and hover graphics:** unlabelled x and y axes crossing at the page's centre. Hovering a clue (its text and squares only) draws its curve in red pen (`lib/hoverGraphics.ts`): Projects figure-eights, Music sine, Resume eˣ, Teaching parabola, Puzzles stairs, Writing loops, About a swirl. Each hover is a new trace, as long as the hover lasted, keeping that length as it moves; every one leaves the page 10 s after the hover ends.
- **Pages:** Projects (cards with pencil sketches, red-pen circled numbers, and links: the STR poster PDF, the subway report PDF and code), Music (the Ivy Film Festival trailer, doormatt's SoundCloud and three Brown Student Radio playlists, all playing on the page), Puzzles, Writing, Teaching, Resume and About (with the photo): drafts, with TODOs where your input is needed.
- **Footer:** real email, GitHub and LinkedIn links; the resume PDF link is still a placeholder.
- **The old industrial theme** is kept in a git stash ("Industrial theme…") in case it's ever wanted.

## Content notes

- **Projects (in this order):** Foliage; NYC subway forecasting (ST-GCN, 2025, with Adin Pepper Fox and Christopher Parvankin; the card shows the report's test MAE, 0.087 on 2024, normalized; never the "89% within 5%", see below); radar signal ML at STR (–19 dB → +5.6 dB; the poster is public and linked as a PDF); the trajectory-to-cam pipeline (its Drawing Generator is hosted on the site at `/cam`, from `public/cam/`, copied from the `music-box` repo). Four projects, two rows of two. The Transformer/LoRA project is off the page.
- **KL Convergence:** in the bio as the current role, not a project (client work).
- **Leave off:** intro course projects, systems class projects, tutoring details, high school activities. No public code from Brown course assignments (the subway repo is the exception: a self-chosen team final project, already public, linked from its card).
- **Music:** credited as doormatt (lowercase, always).

## Subway forecasting: tabled (December 2026)

What we found when we reran the team's model, and what to do with it. Scripts, results and a plot are in [subway-experiments/](subway-experiments/).

**Rerunning the original.** The repo (`adinpf/NYC-Subway-Pedestrian-Flow`) has the trained 10-epoch weights and the prepared data. It runs in the `free_coding` conda env with `numpy<2` (TensorFlow 2.15 can't load NumPy 2), and the weather window must be transposed to (24 hours × 42 features) to match the saved GRU. It reproduces the report: MAE ≈ 0.09 on a random sample of 2024.

**Two problems with the original.**
- **The "89% within 5%" was really within 500%.** The repo's `MarginAccuracy(margin=5.0)` counts a prediction as right if it's within 5 × the true value. Measured properly, about 6% of predictions are within 5%. Never use the 89%.
- **Naive baselines beat it.** On 2024 (normalized MAE): the model 0.085 (April), "same hour yesterday" 0.050, "same hour last week" 0.033. It undershoots rush peaks by about a third, draws weekday rush hours on weekends, and 9% of its predictions are below zero.

**A small model fixes it.** A 2,497-parameter MLP (`small_model.py`) with 60 inputs: the station's last 24 hours, the same hour 1 and 2 weeks ago, its graph neighbours' last 3 hours, hour and day of week, and an output that can't go below zero. Trained on 2023 (December held out for validation), tested on all of 2024:

| Model | 2024 MAE |
|---|---|
| Original DSTGCN | 0.085 (April) |
| Same hour last week | 0.033 |
| Linear, same 60 inputs | 0.027 |
| **Small MLP** | **0.019** |
| Small MLP without the graph | 0.0195 |

4.4× lower error than the original and 40% lower than the best baseline; it trains in about 10 seconds. Honest caveats: the weekly lag does most of the work, and the subway graph barely helps.

**When we pick it back up.**
1. Give the scripts and results a permanent home (Matthew's fork of the subway repo), and convert errors to riders per hour with the 2023 per-station ranges.
2. Decide how to frame it on the site: the team's original, the bug and baselines found on review, then the fix. It shows measuring things properly; frame it as new work, not the class project.
3. **The time lapse:** April 2024, 426 stations at their real positions on graph paper, dot size for actual riders and a red-pen ring for the prediction, play/pause, a scrubber over 720 hours, a clock, and click a station for its month. The data is ready to export (`april_pred_small.npy`, `april_actual.npy`, station coordinates); packed small it's well under 1 MB. It belongs on the subway project's own page.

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
