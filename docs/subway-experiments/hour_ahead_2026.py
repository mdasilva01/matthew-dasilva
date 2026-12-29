"""
The smaller next-hour model's forecasts for 2026, with games and the graph network, and its score on the year.
This is the version tested on 2026, before the clock changes and big days: run it on commit aae6905 of that
repo. The site's map now comes from november_2026.py.

    python hour_ahead_2026.py <NYC-Subway-Pedestrian-Flow folder> <output .npy>

The same steps as small_model/test_small_2026.py there, which keeps only the scores. Writes nothing in that folder.
"""
import sys

sys.dont_write_bytecode = True
REPO, OUT = sys.argv[1:3]
sys.path.insert(0, f"{REPO}/small_model")
import numpy as np
import torch

from events import RUNS, Crowds
from graph import SIZES, WARM, GraphWave, predict, prepare, subway_rings
from ridership_model import Data, hours_of
from wave import forecasts

torch.set_num_threads(4)
data, old = Data("2026-12", Crowds), Data("2025-12", Crowds)
data.lo, data.span = old.lo, old.span
V = data.V.numpy()
hours = hours_of(data, 2026)
hours = hours[hours <= np.flatnonzero(V.sum(1) > 0)[-1]]
lead = WARM + 24
all_hours = np.r_[np.arange(hours[0] - lead, hours[0]), hours]
F = forecasts(data, all_hours, main="slim")
saved = torch.load(f"{RUNS}/graph_large_slim.pt", weights_only=True)
net = GraphWave(subway_rings(), *SIZES["large"])
net.load_state_dict(saved["net"])
p = predict(net, prepare(V[all_hours], F, data.ix[all_hours], saved["a"].numpy(), saved["b"].numpy()), np.arange(lead, len(all_hours)))
np.save(OUT, p.astype(np.float32))

err, ix = np.abs(p - V[hours]), data.ix[hours]
print("riders", err.mean(), "| share of ridership", err.sum(dtype=float) / V[hours].sum(dtype=float))
day = (ix.dayofyear.values - 1)
riders = np.array([err[day == d].mean() for d in np.unique(day)])
scaled = np.array([(err[day == d] / data.span).mean() for d in np.unique(day)])
for name, x in (("riders", riders), ("normalized", scaled)):
    print("worst days by", name, [(str(ix[day == d][0].date()), round(float(x[d]), 4)) for d in np.argsort(-x)[:6]])
