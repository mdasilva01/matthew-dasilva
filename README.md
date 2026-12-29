# matthew-dasilva

My personal site: one crossword, with every page behind a clue. Built with Next.js, React and plain CSS.

- **The crossword** is new on every visit: the words stay put (`src/lib/content.ts`), and the black squares are grown around them (`src/lib/field.ts`).
- **Pages turn over** square by square (`src/components/tiles.ts`, `src/components/ghost.ts`).
- **The puzzles** are playable crosswords I made (`src/components/CrosswordPlayer.tsx`).
- **The project pages** have something to play with: a subway forecast for all 426 stations, a cam you can turn, and sounds on their way from random to a word.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Changing it

- **Words:** all in `copy.html`. Change them, save, and the site changes.
- **Links, dates and the crossword's words:** `src/lib/content.ts`.
- **Tab icon and link preview:** `scripts/share-images.py` draws them from the site's fonts and tagline.
- **The subway map's data:** the scripts are in `docs/subway-experiments/`.
