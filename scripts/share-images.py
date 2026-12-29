"""
Draw the browser tab's icon and the picture shown with shared links, from the site's own fonts and words.

    npm run build && python scripts/share-images.py

Needs fontTools, brotli and Pillow, and Google Chrome. Run it again if the name, photo or tagline changes.
"""
import glob, html, re, subprocess, tempfile
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "src/app"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
INK, PAPER, SQUARE = "#1b1a1e", "#f7f3ea", "#fffef8"

fonts = {}
for file in glob.glob(str(ROOT / ".next/static/media/*.woff2")):
    font = TTFont(file)
    if ord("M") in font.getBestCmap() and not font["post"].italicAngle:
        fonts[font["name"].getDebugName(1).split(" ")[0]] = file

# The icon: one filled-in square.
heavy = instantiateVariableFont(TTFont(fonts["Libre"]), {"wght": 900})
glyph = heavy.getGlyphSet()[heavy.getBestCmap()[ord("M")]]
pen = SVGPathPen(heavy.getGlyphSet(), ntos=lambda v: str(round(v)))
glyph.draw(pen)
cap = heavy["OS/2"].sCapHeight
k = 34 / cap
icon = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" fill="{SQUARE}" stroke="{INK}" stroke-width="6"/>'
    f'<path transform="translate({32 - glyph.width * k / 2:.2f} {32 + cap * k / 2:.2f}) scale({k:.5f} {-k:.5f})" fill="{INK}" d="{pen.getCommands()}"/></svg>'
)
(APP / "icon.svg").write_text(icon)

# The preview: the name crossing itself, the photo and the tagline.
copy = (ROOT / "copy.html").read_text()
tagline = html.unescape(re.search(r"<h3>Tagline.*?</h3>\s*<p>(.*?)</p>", copy, re.S)[1])
S, TOP = 75, -22
letters = {(2, 1 + i): c for i, c in enumerate("DASILVA")} | {(1 + i, 2): c for i, c in enumerate("MATTHEW")}
black = {(0, 4), (0, 9), (0, 10), (1, 0), (1, 6), (2, 8), (3, 4), (4, 0), (4, 7), (5, 4), (5, 5), (6, 0), (7, 5), (7, 8), (7, 12), (8, 2), (8, 3), (8, 10), (8, 15), (3, 15), (1, 9), (0, 15)}
assert not black & letters.keys()
cells = "".join(
    f'<i style="left:{c * S}px;top:{TOP + r * S}px;{"background:" + INK if (r, c) in black else ""}">{letters.get((r, c), "")}</i>' for r in range(9) for c in range(16)
)
face = lambda name: f'@font-face{{font-family:{name};src:url("file://{fonts[name]}");font-weight:100 900}}'
page = f"""<!doctype html><meta charset="utf-8"><style>{face("Libre")}{face("Newsreader")}
*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:{SQUARE}}}
i{{position:absolute;width:{S + 2}px;height:{S + 2}px;border:2px solid {INK};font:900 50px/{S - 2}px Libre;text-align:center;color:{INK}}}
.p{{position:absolute;border:2px solid {INK};background:{PAPER}}}
img{{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block}}
p{{margin:0;font:500 36px/1.22 Newsreader;color:{INK};padding:0 28px;height:100%;display:flex;align-items:center}}</style>
{cells}<div class="p" style="left:{12 * S}px;top:{TOP + S}px;width:{3 * S + 2}px;height:{3 * S + 2}px"><img src="file://{ROOT}/public/portrait.jpg"></div>
<div class="p" style="left:{9 * S}px;top:{TOP + 4 * S}px;width:{6 * S + 2}px;height:{3 * S + 2}px"><p>{html.escape(tagline)}</p></div>"""

with tempfile.TemporaryDirectory() as folder:
    folder = Path(folder)

    def shoot(name, markup, width, height):
        (folder / f"{name}.html").write_text(markup)
        subprocess.run(
            [CHROME, "--headless=new", f"--user-data-dir={folder}/chrome", "--no-first-run", "--allow-file-access-from-files", "--hide-scrollbars", "--virtual-time-budget=3000",
             f"--window-size={width},{height}", f"--screenshot={folder}/{name}.png", f"file://{folder}/{name}.html"],
            check=True, capture_output=True, timeout=60,
        )
        return Image.open(folder / f"{name}.png").convert("RGB")

    shoot("share", page, 1200, 630).save(APP / "opengraph-image.jpg", quality=88, optimize=True)
    big = shoot("icon", f'<body style="margin:0"><div style="width:512px;height:512px">{icon}</div>', 512, 512)
    big.resize((180, 180), Image.LANCZOS).save(APP / "apple-icon.png", optimize=True)
    big.convert("RGBA").save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
(APP / "opengraph-image.alt.txt").write_text(f"Matthew DaSilva, spelled out in a crossword. {tagline}")
