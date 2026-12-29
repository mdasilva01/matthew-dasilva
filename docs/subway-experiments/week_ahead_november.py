"""
The week-ahead model's forecasts for November 2026, made a week before each day, for pack_map.py:

    python week_ahead_november.py <NYC-Subway-Pedestrian-Flow folder> <out.npy>

The model tested in small_model/test_week_2026.py ("stadiums and hubs"), 14 days past the newest data.
Shaped like the next-hour model's forecasts: every hour of 2026, but only November is filled in.
"""
import sys
import numpy as np, torch

REPO, OUT = sys.argv[1:3]
sys.path.insert(0, f"{REPO}/small_model")
torch.set_num_threads(4)
from events import RUNS, CrowdModel, Crowds, add, add_hubs, base_model, table
from ridership_model import hours_of
from test_week_2026 import SEEDS
from week_ahead import WeekData

GAP = 14
data = WeekData("2026-12", Crowds)
hours = hours_of(data, 2026)
november = hours[data.ix.month[hours] == 11]
saved = torch.load(f"{RUNS}/events_week.pt", weights_only=True)
base = np.mean([base_model(data, True, s)(november, GAP) for s in SEEDS], 0)
t = table(data, data.crowds.rows(14, True), base, november, True)
models = []
for state in saved["crowd"]:
    m = CrowdModel(t["x"].shape[1])
    m.load_state_dict(state)
    models.append(m.eval())
p = add_hubs(add(base, t, models), data, november, {v: e.numpy() for v, e in saved["hubs"].items()}, True)
out = np.zeros((len(hours), data.N), np.float32)
out[november - hours[0]] = p
np.save(OUT, out)
