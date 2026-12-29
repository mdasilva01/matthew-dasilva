// Makes the crosswords the site picks from: 33 for each shape of screen, saved
// in src/lib/patterns.json. Growing one takes about 0.1 s, too long to do on
// every visit.
//
//   npm run patterns
//
// Run it again after moving a word in the grid (src/lib/content.ts); the build
// stops and says so if you forget. Changing a clue doesn't matter.

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";

const COUNT = 33;
const copyLoader = createRequire(import.meta.url)("./copy-loader.cjs");

// The site's own code, read as the site reads it: imports without ".ts", and copy.html as text.
registerHooks({
  resolve: (name, context, next) => next(/^\.\.?\//.test(name) && !/\.\w+$/.test(name) ? `${name}.ts` : name, context),
  load: (url, context, next) =>
    url.endsWith("/copy.html") ? { format: "module", source: copyLoader(readFileSync(new URL(url), "utf8")), shortCircuit: true } : next(url, context),
});

const { growPattern, pack } = await import("../src/lib/field.ts");
const patterns = Object.fromEntries(["wide", "narrow"].map((shape) => [shape, Array.from({ length: COUNT }, () => pack(growPattern(shape)))]));

const file = new URL("../src/lib/patterns.json", import.meta.url);
writeFileSync(file, `${JSON.stringify(patterns, null, 1)}\n`);
console.log(`Saved ${COUNT} patterns for each shape of screen in src/lib/patterns.json`);
