"""
Run the team's trained DSTGCN (10-epoch weights) over 2024 and save
predictions and actuals for every station and hour of April 2024.

Run from the repo root (the repo's code reads data/... relative paths):
    cd <repo> && python <this file> <out_dir>

Windowing follows model/make_windows.py exactly, restricted to the
timestamps we ask for, so we don't build all 8,760 windows of 2024.
"""
import os
import sys
import json
import time

import numpy as np
import pandas as pd
import tensorflow as tf
from numpy.lib.stride_tricks import sliding_window_view

sys.path.insert(0, os.getcwd())
from architecture.DSTGCN import DSTGCN  # noqa: E402
from preprocessing.build_adjacency_matrix import build_adjacency_matrix  # noqa: E402
from model.make_windows import split_external  # noqa: E402

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
WEIGHTS = "model/dstgcn_full_model_10epochs"
SEED = 0


def build_inputs(temporal, external, graph):
    """Everything make_windows precomputes, keyed by timestamp."""
    ridership_features, weather_features = split_external(external)
    tf_df = temporal.set_index("transit_timestamp").sort_index()
    station_ids = [int(s) for s in graph.nodes]

    station_windows = {}
    for sid, grp in tf_df.groupby("station_complex_id"):
        arr = grp[["ridership", "transfers"]].values
        wins = sliding_window_view(arr, window_shape=24, axis=0)
        ts_ends = grp.index[(grp.index.month > 1) | (grp.index.day > 1)]
        station_windows[sid] = dict(zip(ts_ends, wins))

    weather_arr = weather_features.values
    ext_wins = sliding_window_view(weather_arr, 24, axis=0)
    ext_ts = weather_features.index[(weather_features.index.month > 1) | (weather_features.index.day > 1)]
    external_windows = dict(zip(ext_ts, ext_wins))

    y_true_df = (
        tf_df.reset_index()
        .pivot(index="transit_timestamp", columns="station_complex_id", values="ridership")
        .reindex(columns=station_ids, fill_value=0)
    )
    return station_ids, station_windows, external_windows, ridership_features, y_true_df


def window(ts, station_ids, station_windows, external_windows, ridership_features, y_true_df):
    temp_np = np.stack([station_windows.get(sid, {}).get(ts, np.zeros((2, 24))) for sid in station_ids])
    weather = external_windows[ts].astype(np.float32)
    # sliding_window_view gives (features, 24); the trained GRU expects
    # (24 hours, features), as the checkpoint's (42, 126) kernel shows.
    weather = np.nan_to_num(weather).T[None]
    day_before = ts - pd.Timedelta(days=1)
    idx = ridership_features.index
    mask = (idx.year == day_before.year) & (idx.month == day_before.month) & (idx.day == day_before.day)
    rider = ridership_features.loc[mask].values.astype(np.float32)
    y = y_true_df.loc[ts, station_ids].values.astype(np.float32)
    return (
        tf.convert_to_tensor(temp_np, tf.float32),
        tf.convert_to_tensor(weather),
        tf.convert_to_tensor(rider),
        y,
    )


def main():
    t0 = time.time()
    spatial = pd.read_parquet("data/final_data/spatial_data.parquet")
    external_2023 = pd.read_parquet("data/final_data/external_2023.parquet")
    external_2024 = pd.read_parquet("data/final_data/external_2024.parquet")
    temporal_2024 = pd.read_parquet("data/final_data/temporal_2024.parquet")
    graph = pd.read_pickle("data/subway_network.pkl")
    print(f"loaded data in {time.time() - t0:.1f}s", flush=True)

    # Model sizes exactly as main.py builds them (from the 2023 frames).
    temporal_cols = pd.read_parquet("data/final_data/temporal_2023.parquet", columns=None).columns
    rid_2023, weather_2023 = split_external(external_2023)
    model = DSTGCN((len(temporal_cols), len(rid_2023.columns), len(weather_2023.columns), 1))

    station_ids, sw, ew, rf, ydf = build_inputs(temporal_2024, external_2024, graph)
    A = tf.convert_to_tensor(build_adjacency_matrix(graph), tf.float32)
    S = tf.convert_to_tensor(spatial.values.astype(np.float32))
    assert [int(n) for n in spatial.index] == station_ids, "spatial rows not in graph order"

    def predict(ts):
        temp, weather, rider, y = window(ts, station_ids, sw, ew, rf, ydf)
        pred = model((S, temp, rider, weather, A), training=False).numpy()[:, 0]
        return pred, y

    # Build variables with one call, then load the trained weights.
    first = pd.Timestamp("2024-04-01 00:00")
    predict(first)
    status = model.load_weights(WEIGHTS)
    status.expect_partial()
    print("loaded weights", WEIGHTS, flush=True)

    # 1) Sanity check against the report: a random sample of 2024 hours.
    all_ts = [t for t in ydf.index if (t.month > 1 or t.day > 1)]
    rng = np.random.default_rng(SEED)
    sample = [all_ts[i] for i in rng.choice(len(all_ts), 400, replace=False)]

    def metrics(pairs):
        maes, m500, m5, pears = [], [], [], []
        for pred, y in pairs:
            err = np.abs(y - pred)
            maes.append(err.mean())
            m500.append((err <= 5.0 * np.abs(y)).mean())  # what the repo's MarginAccuracy(5.0) computes
            m5.append((err <= 0.05 * np.abs(y)).mean())   # a true 5% margin
            yc, pc = y - y.mean(), pred - pred.mean()
            pears.append((yc * pc).sum() / (np.sqrt((yc**2).sum()) * np.sqrt((pc**2).sum()) + 1e-5))
        return {
            "mae": float(np.mean(maes)),
            "within_500pct_repo_metric": float(np.mean(m500)),
            "within_5pct": float(np.mean(m5)),
            "pearson_per_hour": float(np.mean(pears)),
            "hours": len(pairs),
        }

    t1 = time.time()
    check = metrics([predict(ts) for ts in sample])
    print("2024 sample:", json.dumps(check), f"({time.time() - t1:.1f}s)", flush=True)

    # 2) April 2024, every hour, in order.
    april = [t for t in ydf.index if t.month == 4]
    preds = np.zeros((len(april), len(station_ids)), np.float32)
    actual = np.zeros_like(preds)
    t2 = time.time()
    for i, ts in enumerate(april):
        preds[i], actual[i] = predict(ts)
    print(f"april: {len(april)} hours in {time.time() - t2:.1f}s", flush=True)
    april_metrics = metrics(list(zip(preds, actual)))
    print("april:", json.dumps(april_metrics), flush=True)

    # Per-station pooled correlation over the month (how well each station's
    # daily shape is followed), and naive baselines to compare against.
    def pooled(p, a):
        return float(np.corrcoef(p.ravel(), a.ravel())[0, 1])

    same_hour_yesterday = np.full_like(actual, np.nan)
    prev_day = ydf.loc[[t - pd.Timedelta(days=1) for t in april], station_ids].values
    same_hour_yesterday[:] = prev_day
    last_hour = ydf.loc[[t - pd.Timedelta(hours=1) for t in april], station_ids].values
    baselines = {
        "model_mae": float(np.abs(preds - actual).mean()),
        "same_hour_yesterday_mae": float(np.abs(same_hour_yesterday - actual).mean()),
        "last_hour_mae": float(np.abs(last_hour - actual).mean()),
        "model_pooled_corr": pooled(preds, actual),
        "same_hour_yesterday_pooled_corr": pooled(same_hour_yesterday, actual),
    }
    print("baselines:", json.dumps(baselines), flush=True)

    stations = (
        temporal_2024.drop_duplicates("station_complex_id")
        .set_index("station_complex_id")
        .loc[station_ids, ["station_complex", "borough", "latitude", "longitude"]]
        .reset_index()
    )
    np.save(os.path.join(OUT, "april_pred.npy"), preds)
    np.save(os.path.join(OUT, "april_actual.npy"), actual)
    stations.to_csv(os.path.join(OUT, "stations.csv"), index=False)
    with open(os.path.join(OUT, "summary.json"), "w") as f:
        json.dump(
            {
                "weights": WEIGHTS,
                "hours": [str(t) for t in april[:1]] + [str(april[-1])],
                "sample_2024": check,
                "april": april_metrics,
                "baselines": baselines,
            },
            f,
            indent=2,
        )
    print("done", f"{time.time() - t0:.1f}s total", flush=True)


if __name__ == "__main__":
    main()
