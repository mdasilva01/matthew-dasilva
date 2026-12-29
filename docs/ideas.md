# Ideas for the personal site

A running list for the personal site (this repo). Sketches, not decisions.

**Who it's for:** ML engineering teams first (Spotify ML Engineer: personalization, recommendations, audio), data science teams too, and anyone curious. Lean ML engineering (decided December 2026). A reviewer should leave knowing three things: you build real ML systems, you measure things properly, and you make things nobody else would (synths, puzzles, a cam that draws).

## Next time, in order

Reviewed December 5, 2026, after the puzzles went in. Matthew is working on Foliage next (separate repo, `~/personal-website`); come back here once Foliage is live. The resume (PDF and web page) is separate and comes first for him.

**Blocking: before anyone sees the site**
1. **Deploy.** There's no public URL yet. Vercel, like Foliage; about 15 minutes once 2 and 3 are done.
2. **The bio shows a TODO on the About page:** "(TODO: how to describe this publicly.)" after the KL Convergence line. Needs one sentence from Matthew (`bio` in `src/lib/content.ts`).
3. ~~Foliage has nothing to click~~: live at https://www.synthetic-foliage.com/ and linked ("Try it") from its card and its page (December 28, 2026). Its Music entry is off that page (December 29, 2026).

**Thin: works, but undersells**
4. **Project pages.** Each project is only a card. Each should open a page an MLE reviewer reads in two minutes: the problem, what was built, the result with its number, what's next, links. Cam generator and Foliage first. **Cam is built** (`/projects/cam`, December 28, 2026; words are a draft), and so is Foliage (`/projects/foliage`; its figure plays four walks drawn at random from the 11 Matthew picked by ear; sources in `foliageWaves.ts`. The other seven picks are in Foliage's own folder, not here). To add another: its text in copy.html, a `page` on the project in `content.ts`, and its figure and row counts in `layouts` in `src/app/projects/[slug]/page.tsx`.
5. **Writing only says "Coming soon."** Matthew has a play, music reviews and other pieces to send (December 29, 2026); "Describe a sound" is off the page. A technical piece to go with them: the subway audit (the margin-accuracy bug, honest baselines, a small model beating them; notes and results in "Subway forecasting: tabled" below). It's the "measures things properly" story. "Describe a sound" follows once Foliage's ML work has results.
6. **Teaching problem sets say "Coming soon."** Either Matthew sends a couple that are his to share, or drop the heading until then.

**Polish**
7. **Phones get no graphics.** The contact links' curves only draw on hover.
8. **Sharing details:** a link-preview (Open Graph) image for LinkedIn and iMessage, a favicon of our own (it's still Next's default), a real README for the GitHub repo.
9. **Before launch:** fast first load, keyboard navigation, screen-reader labels, a phone pass.

**Suggested order:** KL wording (a minute for Matthew), then project pages for cam and Foliage, then deploy once Foliage is live.

**Still good ideas, later:**
- **One through-line,** in the tagline and About: e.g. "I build ML for messy, human signals: radar, language, sound."
- **Clue order and weight:** Projects first; Projects and Writing feel like the main event, Music, Puzzles and Teaching lighter.
- **About ties it together:** music and puzzles for the same reason as ML, finding structure in things people make.
- **Resume page:** the web version of the one-page resume, from the same content as the PDF.
- The subway revisit and time lapse (tabled, see below); dark mode as a blueprint.

## Where it is now

- **Look:** a puzzle-maker's notebook (decided and built; design notes in [home-page.md](home-page.md)): graph paper, ink, crossword squares, red pen.
- **Title page:** one crossword from edge to edge (Matthew's idea, December 2026). Every load gets a new pattern (`lib/pattern.ts`): one of 224 word layouts (76 on the narrower grid for screens up to 1000px wide), all with PROJECTS as 1 Across, found and scored ahead of time by `npm run layouts` (5,938 are legal; better scores are likelier, and the name's place is picked first), then black squares grown around it by simulated annealing (`lib/field.ts`: 16.5% black like his BPR puzzles, no short runs or 2x2 clumps, near half-turn symmetry). The eight squares where other pages' titles go are always white, so no word ever lands on black: that leaves 118 of the wide layouts and 40 of the narrow (`clearOfTitles` in `pattern.ts`). The pattern stays the same while moving between pages, and page headings use its numbers. Changing a word means updating `scripts/layouts.mjs` and rerunning it. On load only the name is filled in, rolling in letter by letter once everything else has landed; the photo (four squares by four, no tape) the card and the clues turn up block by block in random order. The crossword fills the window, with no footer: the contact links are a row under the clues. Scrolling past the top or bottom pulls the crossword along and springs back (`useStretch.ts`), in place of the browser's bounce. Pointing at a clue turns over its word, which stays (on touch screens: first tap shows the word, second opens the page). The name is in the grid without numbers or clues. Matthew's own layout is `gridWords` in content.ts. All letters and lines are black; pointing at a page word (in the grid or its clue) turns it yellow; the name's old clues are on the card and open the About page; clicking opens the page. The clues, photo and tagline are paper laid over the grid, cut along its lines. On every screen the photo is 4 x 4 squares, the card 6 x 4 and the clues 6 x 9, and all the type scales with the squares. Up to 1000px wide the grid is 10 columns by 16 rows: words, then photo and card, then clues.
- **About:** its own page again (`/about`): bio and interests for now, to be fleshed out.
- **Changed December 28, 2026 (this wins over the entry below):** a link keeps your scroll place, with spare crossword under a shorter page until you've scrolled up to it (`place.ts`). The name rolls in last only on the first load; coming back to the title page, every word is filled in and all of it turns up together. On narrow screens every page has the title page's squares, ten across; a sheet's contents keep their own bigger unit (`--sheet-step`). The blur behind puzzles is off for now (`BLURS` in `PageBoard.tsx`). However a page is left, and whenever, it turns over: by a link, by Back or Forward, or while it's still turning up (what hadn't started never comes, what's on its way finishes and turns over again; `ghost.ts`). The crossword is drawn once per visit, in the layout, and pages are fetched ahead, so a click doesn't wait for the server. The turning squares are made straight on the page, only where they can be seen (`tiles.ts`). Pages under another, a project's or a puzzle's, don't have the big word (PROJECTS, PUZZLES) at the top; their own name is on their paper.
- **Pages on the crossword:** Every page (December 2026) has the same black squares and clue panel as the title page, in the same place (`PageBoard`, `CluePanel`, `session.ts`), the current clue in yellow, the page's word in full-size squares, and its content as paper blocks a whole number of squares each (project cards 8 x 10), which turn up block by block. Pages change in one go: the old page's squares turn over as the new one's turn up, and a square that's in both is one tile with the old page on its front and the new one on its back (`ghost.ts`: a copy of the old page's squares laid over the new page); the clue panel stays put (`useTurning.ts`: every square draws its delay from the same range and start, so every order is equally likely; a square always takes 1 s, the name's and clue words' letters 0.72 s, and starts on average 4 ms after the last, so bigger pages take longer; one in five spins twice in the same time; a page's title turns with the rest, but the name on the title page rolls in last, letter by letter). Each square starts flat, tips forward and goes right over until it's flat on its back, slow at both ends, with no fading; new ones do exactly the reverse (one animation, `tile-turn`, played backwards). Squares are solid: the back matches the square of the crossword it's on, white or black (`matchBacks`), so a turn starts from what's already there (no shading as they tilt; Matthew read it as fading). Up to 1000px wide a page is eight squares across and the clues come after it. Sketches are ink with one part in red. Each page lists its blocks (`BoardPage`, `PageBoard`): a side, a number of rows, 8 columns unless said; they sit in two columns on wide screens and one on narrow. The music players are left out of the squares that turn, so they fade in slowly once loaded and their sheet has landed. Behind a puzzle (not the list of them), the crossword (not the title or the clues) slowly blurs once everything has landed (`.page-blur`), stays blurred from one puzzle to the next, and sharpens as you leave, before the squares turn over. The puzzle player is one plain sheet, 17 squares by 12, its grid always nine squares by nine; on narrow screens the grid runs edge to edge and the sheet is as tall as its clues, rounded up to a whole square. Words found from their clues roll in letter by letter, one clean turn from blank to letter.
- **Contact links' curves:** pointing at Email, GitHub or LinkedIn draws in red pen from under the link (`PenCurves.tsx`, `lib/penCurves.ts`): cursive loops for Email (writing a letter), figure-eights for GitHub (a branch that splits and merges), a spiral for LinkedIn (a network growing from one point). A trace grows as long as the hover lasts, then keeps its length and slides off the page within 10 s; under paper, over white squares and lost under black ones, except the spiral, which goes over both. Clues and page titles draw nothing. The older axes and the other four curves (sine, parabola, stairs, exponential) are in git, commit 640ec50. The pen circles are still rather than drawn (`.pen-circle path`).
- **Pages:** Projects (cards with pencil sketches, red-pen circled numbers, and links: the STR poster PDF, the subway report PDF and code), Music (the Ivy Film Festival trailer, doormatt's SoundCloud and three Brown Student Radio playlists, all playing on the page), Puzzles (eight playable crosswords, see "Puzzles section"), Writing (one placeholder), Teaching (where taught; problem sets "coming soon") and Resume (draft). Pushed to GitHub (commit 640ec50); not deployed.
- **Footer:** real email, GitHub and LinkedIn links; the resume PDF link is still a placeholder.
- **The old industrial theme** is kept in a git stash ("Industrial theme…") in case it's ever wanted.

## Content notes

- **Projects (order on the page: Foliage, subway, cam, radar):** Foliage; NYC subway forecasting (ST-GCN, 2025, with Adin Pepper Fox and Christopher Parvankin; the card shows the new model's average miss on 2026, 6.7% of ridership, next to "same hour last week" at 15.4%, and credits the team for the original; never the "89% within 5%", see below); radar signal ML at STR (–19 dB → +5.6 dB; the poster is public and linked as a PDF); the trajectory-to-cam pipeline (its Drawing Generator is hosted on the site at `/cam`, from `public/cam/`, copied from the `music-box` repo). Four projects, two rows of two. The Transformer/LoRA project is off the page.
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

**A better model (December 28, 2026).** Built in Matthew's fork, branch `small-model`, folder `small_model/` (its README has everything): 58,625 parameters, trained on 2023-24, tuned on 2025, tested once on 2026. It misses by 24.3 riders per station-hour, 6.9% of ridership (MAE 0.0165), against 54.6, 15.4% and 0.0351 for "same hour last week". Don't put these next to the old 0.019: that was on 2024. It needs the last hour's riders and the MTA publishes about a week late, so it can't run live. The week-ahead model there can: 1 to 7 days ahead it misses by 38.2 riders, 10.8% (MAE 0.0250), against 50.8 and 14.4% for a typical day of the same kind, also tested once on 2026. It knows the stadiums' games. The "wave" (`wave.py`) passes each station's last two hours of surprises to the others through learned links: 3.9% fewer missed riders for the next-hour model with games, but only judged on 2025 (0.0157 to 0.0153), so it isn't in the headline numbers or on the map; it needs data after December 16, 2026 for a clean test. A graph network (`graph.py`, 29,729 numbers against the wave's 2.18 million) replaced it on the page: 4.3% fewer missed riders on 2025 (0.0157 to 0.0151), roughly tied with the wave, all 426 stations better, leak check passed. **On the site since December 29, 2026: the smaller hour-ahead model**, one main network with 63 inputs plus games and the graph network, 58,149 numbers in all. On 2026 it misses by 23.8 riders, 6.7% (MAE 0.0163); the full-size version, 217,511 numbers, by 23.1 and 6.5%. The graph network cut missed riders by 5.0% on 2026 (4.1% on the full size). It's the second time an hour-ahead model was scored on 2026, with nothing tuned on the first.

**On the site now (`/projects/subway`).** The numbers above, and the time lapse: `SubwayFigure`, fed by `public/subway/`, now November 2026 with both models' forecasts, the hour-ahead ones from `hour_ahead_2026.py`, the week-ahead ones from `week_ahead_november.py`, packed by `pack_map.py <repo folder> public/subway <hour-ahead forecasts> <week-ahead forecasts>`. Not April 2024 any more, because the new model trained on it. Its worst day of 2026 was November 1 (marathon Sunday, and the clocks changing). The paper the team's design came from is credited and linked in "The problem": Yu et al., 2021, https://doi.org/10.1016/j.neucom.2020.09.043.

**When we pick it back up.**
1. Done: the scripts and results live in Matthew's fork, with errors in riders.
2. Decide how to frame it on the site: the team's original, the bug and baselines found on review, then the fix. It shows measuring things properly; frame it as new work, not the class project.
3. Done: the time lapse, above.

## Puzzles section

Play the crosswords you've made, on the site. (Word-grouping puzzles: dropped, December 2026.)

- **Which:** five big crosswords and three minis.
- **Built:** `/puzzles` shelves (Crosswords, Minis) with a little picture of each grid; `/puzzles/<slug>` plays one (`src/components/CrosswordPlayer.tsx`): click a square (click again to turn Across/Down), type, Backspace, arrows, Tab / Shift+Tab between clues, Space turns; the current clue in yellow, the crossing clue marked; check and reveal by square, word or puzzle (wrong = red-pen slash, revealed = red corner); a timer that pauses when the tab is hidden; progress saved in the browser; the squares turn over when it's solved. Touch screens get an on-screen keyboard. Squares are 80px in a mini, 36px in a 15 x 15.
- **Adding one:** export from Crosserville as **.ipuz** (keeps shaded and circled squares; .puz works too but loses them), then `node scripts/puz-to-json.mjs "Name.ipuz" my-slug > src/content/puzzles/my-slug.json`, import it in `src/lib/puzzles.ts` and add it to `allPuzzles`. The converter warns if a clue number doesn't match the grid. Crosserville leaves the author blank: add `"author": "Matthew DaSilva"`. Rebuses aren't carried over.
- **On the site (December 2026):** five 15 x 15s: EGO (shaded alter egos: KENT, PARKER, STRANGE, WAYNE), Thresholds (18 shaded squares), Fiction (circled BELOVED, NIGHT, EMMA), Rituals (circled BPR) and Parallels (PARALLEL PARKS; ran April 8, 2025); and three minis: Brown Dining (6 x 6), Double Speak (6 x 6) and Cool Down (7 x 7). All made by Matthew alone. The five big ones ran in the Brown Political Review and their pages say so; the minis were never published (no credit line). The sample mini is gone.
- **Rights:** the five big crosswords were first published in the Brown Political Review: credited in each puzzle's `note`; worth a heads-up to BPR before the site goes public.
- **Maybe:** opt-in, anonymous solve stats ("hardest clues", average times). A small data-science touch that fits.
- **Adding more later:** export from Crosserville as `.ipuz` and run the converter. Matthew has an older converter somewhere near his BPR files; not on this Mac as of December 2026.
