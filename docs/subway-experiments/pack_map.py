"""
Pack a month of 2026 for the site's station map: public/subway/{february.bin,stations.json,map.svg}.

    python pack_map.py <NYC-Subway-Pedestrian-Flow folder> public/subway <hour-ahead .npy> <week-ahead .npy>

Reads the riders from small_model/ there (branch small-model). The forecasts, shaped as every
hour of 2026, come from month_2026.py, run once for each model.
february.bin is gzipped rider counts, one per hour and station, as 16-bit numbers with all their low
bytes first and then all their high ones: the riders from a week before the month to its end, then how
far each model's forecast for the month is from them. stations.json has each station's 2023 range, too.
"""
import gzip, json, sys
import numpy as np, pandas as pd, torch

REPO, OUT = sys.argv[1:3]
sys.path.insert(0, f"{REPO}/small_model")
torch.set_num_threads(2)
from ridership_model import Data, hours_of

START, HOURS, SHOWN = "2026-02-01", 672, 4 * 24 + 8  # Thursday the 5th, 8 am, is in map.svg
span = Data("2025-12").span  # each station's 2023 range, as in the tests
data = Data("2026-12")
first = int(np.flatnonzero(data.ix == pd.Timestamp(START))[0])
year = int(hours_of(data, 2026)[0])
V = data.V.numpy()[first - 168 : first + HOURS]
F = [np.load(f)[first - year :][:HOURS] for f in sys.argv[3:]]
A, P = V / span, [M / span for M in F]

G = pd.read_pickle(f"{REPO}/data/subway_network.pkl")
at = {int(i): k for k, i in enumerate(data.ids)}
nodes = [G.nodes[str(i)] for i in at]
K = 11.6
pts = [(round((n["longitude"] + 74.045) * 84.2 * K + 44, 1), round((40.906 - n["latitude"]) * 111 * K + 8, 1)) for n in nodes]
track = "".join("M{} {}L{} {}".format(*pts[at[int(u)]], *pts[at[int(v)]]) for u, v in G.edges)
riders = np.rint(V).astype(int)
counts = np.concatenate([riders, *(np.rint(M).astype(int) - riders[168:] for M in F)])
assert riders.max() < 32768 and np.abs(counts).max() < 32768
low_then_high = counts.astype("<i2").reshape(-1, 1).view(np.uint8).T.tobytes()
raw = gzip.compress(low_then_high, 9, mtime=0)
open(f"{OUT}/february.bin", "wb").write(raw)
stations = [[n["station_name"], " ".join(n["lines"]), *p, int(round(float(s)))] for n, p, s in zip(nodes, pts, np.ravel(span))]
json.dump({"track": track, "stations": stations}, open(f"{OUT}/stations.json", "w"), separators=(",", ":"), ensure_ascii=False)
r = lambda v: 4.6 * np.sqrt(max(float(v), 0))
dots = lambda M: "".join(f'<circle cx="{x}" cy="{y}" r="{r(v):.1f}"/>' for (x, y), v in zip(pts, M))
open(f"{OUT}/map.svg", "w").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 450">'
    f'<path d="{track}" fill="none" stroke="#1b1a1e" stroke-opacity=".25"/>'
    f'<g fill="#1b1a1e">{dots(A[168 + SHOWN])}</g><g fill="none" stroke="#c8352b" stroke-width=".9">{dots(P[0][SHOWN])}</g></svg>'
)
month = A[168:]
miss = lambda M: np.abs(M - month).mean(1)
print("bytes", len(raw), "| last week", miss(A[:-168]).mean(), "| models", [miss(M).mean() for M in P])
by_day = lambda x: x.reshape(-1, 24, x.shape[-1])
for day in range(HOURS // 24):  # the share of riders missed, and all of them together
    real = by_day(V[168:])[day]
    off = [round(float(np.abs(by_day(M)[day] - real).sum() / real.sum()), 3) for M in (V[:-168], *F)]
    print(f"Feb {day + 1}: last week, then the models", off, "| riders", int(real.sum()), "forecasts", [int(by_day(M)[day].sum()) for M in F])
h = SHOWN
print("Feb 5, 8:00 riders", int(riders[168 + h].sum()), "forecasts", [int(np.rint(M[h]).sum()) for M in F], "| Feb miss per station", [round(float(np.abs(M - V[168:]).mean()), 1) for M in F])
gc = next(i for i, n in enumerate(nodes) if n["station_name"].startswith("Grand Central"))
print("Grand Central then:", int(riders[168 + h, gc]), [int(np.rint(M[h, gc])) for M in F], "last week", int(riders[h, gc]))
