# The title page and the pages behind it: theme and content

Discussion notes, before building anything. Direction chosen: **the grid plus the notebook**. See ideas.md for the wider list.

**Structure:** the home page is a **title page**: the name, one line about you, and an index that opens a page for each thing. Projects, Music, Puzzles and the rest each get their own page in the same notebook style.

## The concept in one line

**A puzzle-maker's notebook.** Graph paper, ink, a crossword grid as the structure, and margin notes in red pen. It says maths, puzzles and care in one look, and it's readable at a glance.

Why it fits you: you write crosswords, you studied maths, and you've spent years marking work in red pen (grading, tutoring, TA-ing). The site looks like the page you'd actually work on.

## Look

- **Paper:** warm off-white, with a faint graph-paper grid behind everything (fine lines, a slightly darker line every 5 squares, like real engineering paper).
- **Ink:** near-black for text and grid lines.
- **One accent:** editor's red pen, for circled numbers, underlines, ticks and margin notes. Used sparingly.
- **Maybe a second:** a blue pencil for sketches and diagrams.
- **Light by default (decided).** **Dark mode, later:** a blueprint or chalkboard: deep navy or slate, the grid in pale lines, chalk-white text, and the accent kept.
- **Texture:** subtle only (a little paper grain). No rust, no metal, no leaves.

## Type

- **Grid letters:** bold, upright capitals, like a printed crossword's fill. For the name and the clue numbers.
- **Body:** a calm serif with a newspaper feel (puzzle pages live in newspapers). Easy to read at length.
- **Margin notes:** a handwriting-style font, only for short notes ("← the number that matters"). Too much looks gimmicky.
- **Small labels:** a clean monospace for dates and tags, like the clue numbers' small print.

## The hero: your name as a crossword

MATTHEW and DASILVA are both 7 letters, and both have an **A in second place**, so they cross neatly:

```
    D
  M A T T H E W
    S
    I
    L
    V
    A
```

(DASILVA down, MATTHEW across, sharing the A.)

- The squares start blank and **flip to letters** as the page opens: the flipping tiles from the current site, now as crossword squares.
- Numbers in the corners, as a real crossword would number them (the D square is 1, the M square is 2), with clues beside or below, e.g.:
  - *1 Down: Brown maths and CS graduate, and crossword setter (7)*
  - *2 Across: Builds synths and models (7)*
- The grid of the page itself (the graph paper) lines up with the crossword's squares, so the name looks drawn onto the page.

## The index: a clue list

Under the name, the title page's index is a clue list, like the one beside a crossword. Each clue's answer is a page's name, with its letter count, and clicking it opens that page:

> **Across**
> 3 Things I've built (8) → **PROJECTS**
> 5 Sounds and scores (5) → **MUSIC**
> 7 One page, the whole story (6) → **RESUME**
>
> **Down**
> 4 Grids and groups to solve (7) → **PUZZLES**
> 6 Notes and write-ups (7) → **WRITING**
> 8 Who's this? (5) → **ABOUT**

- The answers show filled in, or as blank squares that fill on hover, so it's a puzzle you can't get stuck on.
- Each page's heading keeps its clue number ("3 Across · Projects"), so the notebook feel carries through.
- Contact (email, GitHub, LinkedIn) sits at the foot of every page rather than being a page.
- On phones the list stacks into one column.

The title page itself stays short: hero, one line, the index, the footer. Nothing to scroll through.

## The pages

1. **About:** a fuller bio, **a photo** (decided: yes), the current role.
2. **Projects:** an index of cards, each one opening its own project page:
   - card: title, year, one-line hook, **the one number circled in red** (MAE 0.08, +24.6 dB SIR, …), one picture;
   - project page: the problem, what you did, results, what you'd do next, links (demo, code if it's yours to share, write-up).
3. **Music:** see below.
4. **Puzzles:** the crosswords and grouping puzzles, each opening a player (see ideas.md).
5. **Writing:** the write-ups, starting with "Describe a sound".
7. **Teaching:** its own page (decided), see below.
6. **Resume:** see below.

## The Music page

What it holds:

- **Your own music:** a few chosen tracks, embedded from wherever they live (Spotify, SoundCloud, Bandcamp). A Spotify embed is a nice touch for a Spotify application.
- **The Ivy Film Festival trailer:** "Original music for the Ivy Film Festival trailer" with the video embedded and a credit line. Check with the festival before embedding or hosting it, and credit them.
- **Foliage:** a link to play it, and maybe a few sounds made with it.
- **Radio:** Brown Student Radio: the weekly show and a playlist or two.
- **Credits as liner notes:** a small credits list (track, role, year, for whom), which borrows the liner-notes idea without making the whole site a record sleeve.

To find out: where your tracks are hosted, which ones you'd show, and the trailer's year and link.

## The Teaching page

- **Problem sets you've written,** each as a card that opens a PDF or a page: topic, level, and a line on what it teaches. Typeset in LaTeX, they suit the notebook look exactly.
- **Where you've taught:** Inspirit AI (ML for high schoolers), the Brown NLP course as TA (and the LoRA final project you designed), SAT classes, tutoring.
- **Maybe one worked example** in full, with red-pen margin notes, to show how you explain things.
- **Check before posting:**
  - Materials written for Inspirit AI or a Brown course may belong to them; ask, or post only what you made on your own.
  - Leave out solutions to anything still being set as homework.
  - Your own tutoring and SAT materials are yours to share.
- Its clue on the title page could be "9 Across: Problems I set (8)" → **TEACHING**.

## The photo

- **On the title page,** beside the name crossword: a small photo taped onto the notebook page, slightly tilted, with a red-pen note in the margin. Readers put a face to the name right away.
- **On About,** a larger one, or a second, more candid one (in the studio, at the radio desk).
- Black-and-white or warm, so it sits with the paper and ink colours.

## The Resume page

- **A web version** in the notebook style: readable on a phone, with sections as clue headings. Recruiters skim it in seconds, so keep it to the one-page, DS/ML-tailored version, not the 22-page master.
- **A Download PDF button** for the same resume.
- **One source:** ideally the web version and the PDF come from the same content, so they never disagree. At first, the PDF can simply be uploaded beside it.

## Other ideas to weigh

- **A "Now" line** on the title page: one sentence on what you're working on this month ("Teaching a synth to make the sound you describe"). Cheap to keep fresh, and it shows momentum.
- **A colophon** in the footer: how the site was made (fonts, the grid, Next.js). Designers and engineers both enjoy these.

## Motion

- Squares flip to letters when the title page opens, and a page's heading squares flip in when you arrive on it.
- Red-pen marks **draw themselves** (a circle around a number, an underline) as they scroll in.
- Nothing constant or busy: the paper stays still.
- With reduced motion on, everything simply appears.

## Content drafts

### Tagline (options)

- "ML engineer, maths person, crossword setter."
- "I build models, synths and puzzles."
- "Machine learning, music, and the occasional crossword."

### Bio (draft)

> I'm an ML engineer at KL Convergence, building models that predict costs for warehouse storage. I studied maths and computer science at Brown, where I also TA'd NLP, ran Brown Student Radio's archive, and wrote the Brown Political Review's crosswords. I make music (including the score for the Ivy Film Festival trailer), and lately I've been building Foliage, a synth in the browser, and teaching it to make the sound you describe.

(To check: how you'd describe the KL work publicly.)

### Projects: hook and number for each

| Project | Hook | The number |
|---|---|---|
| Foliage | A synth in the browser that grows sounds from simple parts, with a seeded randomizer. | (live demo; later the "Describe a sound" results) |
| NYC subway forecasting | Predicting hourly traffic at 426 stations with a spatio-temporal graph network. | MAE ≈ 0.08 on 2024 |
| Radar signal ML (STR) | Separating target from interference in radar signals. | –19 dB → +5.6 dB SIR |
| Transformer from scratch / LoRA | German→English translation from scratch; designed a LoRA project as a TA. | BLEU ≈ 0.34 |
| Trajectory-to-cam or ADMM denoising | A drawn path becomes a 3D-printed cam / a noisy image cleaned by optimization. | (a picture says it) |

### Interests (real)

Music production, radio DJing, writing crosswords, FKA twigs, nature walks, spreadsheets that do too much.

## Voice

Plain, warm, a little dry. Short sentences. Let the work and the numbers do the bragging; the margin notes can be the jokes.

## Open questions

- Decided: light (paper) by default; blueprint as dark mode later.
- Decided: the name crossword is not playable.
- Decided: a photo, on the title page and About.
- Which problem sets to post, and are they yours to share?
- Decided: the cam project.
- Decided: a title page plus a page for each thing.
- Which of your tracks to show, and where they're hosted? The trailer's year and link?
- Decided: the triangle field, waves and old sections are removed (a copy is in a git stash: "Industrial theme…").
