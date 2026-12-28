// Turns copy.html, the file Matthew edits, into the site's text:
// { "Title page": { "Tagline": ["one string per line"] } }. Set up in
// next.config.ts, so saving copy.html updates the site; read by
// src/lib/content.ts.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", middot: "·", rarr: "→", larr: "←", eacute: "é" };

const plain = (html) =>
  html
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&(?:#x([\da-f]+)|#(\d+)|([a-z]+));/gi, (all, hex, dec, name) =>
      hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : (ENTITIES[name] ?? all),
    )
    .replace(/[ \t\r\n]+/g, " ")
    .trim();

function parseCopy(html) {
  const body = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<head[\s>][\s\S]*?<\/head>/i, "");
  const copy = {};
  let section;
  // Alternates: text, heading level, heading, text, heading level...
  const parts = body.split(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/i);
  for (let i = 1; i < parts.length; i += 3) {
    const title = plain(parts[i + 1].replace(/<small\b[\s\S]*?<\/small>/gi, ""));
    if (parts[i] === "2") section = copy[title] = {};
    if (parts[i] !== "3" || !section) continue;
    section[title] = parts[i + 2]
      .split(/<\/?(?:p|li|ul|ol|div|br|body|html)\b[^>]*>/i)
      .map(plain)
      .filter(Boolean);
  }
  return copy;
}

module.exports = function copyLoader(source) {
  return `export default ${JSON.stringify(parseCopy(String(source)))};`;
};
