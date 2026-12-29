"""
The finished forecasts for November 2026, for the site's map (pack_map.py).

    python november_2026.py <NYC-Subway-Pedestrian-Flow folder> slim|week <out.npy>

slim is the smaller next-hour model; week is the week-ahead model, 14 days past the newest data.
Both come from forecast.py there, with every piece in: games, the graph network (next hour only),
big days and clock changes. Shaped as every hour of 2026, with only November filled in.
"""
import sys

sys.dont_write_bytecode = True
REPO, NAME, OUT = sys.argv[1:4]
sys.path.insert(0, f"{REPO}/small_model")
import numpy as np
import torch

from events import Crowds
from forecast import forecast
from ridership_model import Data, hours_of
from week_ahead import WeekData

torch.set_num_threads(4)
data, old = (WeekData if NAME == "week" else Data)("2026-12", Crowds), Data("2025-12")
data.lo, data.span = old.lo, old.span
hours = hours_of(data, 2026)
november = hours[data.ix.month[hours] == 11]
out = np.zeros((len(hours), data.N), np.float32)
out[november - hours[0]] = forecast(data, november, NAME, gap=14)
np.save(OUT, out)
