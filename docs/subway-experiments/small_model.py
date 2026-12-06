"""
A small next-hour ridership model for all 426 NYC subway stations, with few
inputs, compared honestly against naive baselines.

Same data and split as the team's DSTGCN: per-station min-max normalized
ridership (2023 ranges), train on 2023, test on all of 2024. Predict hour t
from information up to hour t-1 only.

Inputs per station and hour (60 numbers):
  - its own last 24 hours
  - the same hour 1 and 2 weeks ago
  - the mean of its graph neighbours over the last 3 hours
  - hour of day (24) and day of week (7), one-hot

Run from the repo root:  python small_model.py <out_dir>
"""
import json
import os
import sys
import time

import numpy as np
import pandas as pd

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(0)


def load():
    graph = pd.read_pickle("data/subway_network.pkl")
    ids = [int(n) for n in graph.nodes]
    frames = []
    for year in (2023, 2024):
        t = pd.read_parquet(f"data/final_data/temporal_{year}.parquet",
                            columns=["station_complex_id", "transit_timestamp", "ridership"])
        frames.append(t)
    t = pd.concat(frames)
    Y = (t.pivot(index="transit_timestamp", columns="station_complex_id", values="ridership")
         .reindex(columns=ids).sort_index())
    full = pd.date_range(Y.index.min(), Y.index.max(), freq="h")
    Y = Y.reindex(full).fillna(0.0)  # the report's rule: missing hours are zero riders
    A = np.zeros((len(ids), len(ids)), np.float32)
    pos = {n: i for i, n in enumerate(graph.nodes)}
    for n in graph.nodes:
        for m in graph.neighbors(n):
            A[pos[n], pos[m]] = 1
    deg = A.sum(1, keepdims=True)
    A_norm = np.divide(A, deg, out=np.zeros_like(A), where=deg > 0)
    return Y, A_norm, ids


def features(Y, A_norm, hours, use_graph=True):
    """X: (len(hours) * N, F), y: (len(hours) * N,). hours are row indices of Y."""
    V = Y.values.astype(np.float32)  # (T, N)
    idx = Y.index
    nb = V @ A_norm.T  # neighbour mean, (T, N)
    blocks = []
    for h in hours:
        own = V[h - 24:h].T                       # (N, 24) last 24 hours, oldest first
        week = np.stack([V[h - 168], V[h - 336]], 1)  # (N, 2)
        parts = [own, week]
        if use_graph:
            parts.append(nb[h - 3:h].T)           # (N, 3)
        hod = np.zeros((V.shape[1], 24), np.float32); hod[:, idx[h].hour] = 1
        dow = np.zeros((V.shape[1], 7), np.float32); dow[:, idx[h].dayofweek] = 1
        parts += [hod, dow]
        blocks.append(np.concatenate(parts, 1))
    X = np.concatenate(blocks)
    y = V[hours].reshape(-1)
    return X, y


def mae(a, b):
    return float(np.mean(np.abs(a - b)))


def main():
    t0 = time.time()
    Y, A_norm, ids = load()
    T, N = Y.shape
    year = Y.index.year
    first_ok = 336  # need two weeks of history
    train_h = np.array([h for h in range(first_ok, T) if year[h] == 2023 and Y.index[h].month < 12])
    val_h = np.array([h for h in range(first_ok, T) if year[h] == 2023 and Y.index[h].month == 12])
    test_h = np.array([h for h in range(T) if year[h] == 2024])
    print(f"loaded {T} hours x {N} stations in {time.time() - t0:.1f}s; "
          f"train {len(train_h)} h, val {len(val_h)} h, test {len(test_h)} h", flush=True)

    V = Y.values.astype(np.float32)
    results = {}

    # Baselines on 2024.
    yt = V[test_h]
    results["baseline_last_hour"] = mae(V[test_h - 1], yt)
    results["baseline_same_hour_yesterday"] = mae(V[test_h - 24], yt)
    results["baseline_same_hour_last_week"] = mae(V[test_h - 168], yt)
    print("baselines:", json.dumps(results), flush=True)

    import tensorflow as tf
    tf.random.set_seed(0)

    def fit_eval(name, use_graph, hidden):
        Xtr, ytr = features(Y, A_norm, train_h, use_graph)
        Xva, yva = features(Y, A_norm, val_h, use_graph)
        Xte, yte = features(Y, A_norm, test_h, use_graph)
        if hidden == 0:
            # Ridge regression, closed form, clipped at zero.
            # In float64: the one-hots plus the bias are collinear, and float32
            # normal equations lose the solution.
            Xb = np.c_[Xtr, np.ones(len(Xtr))].astype(np.float64)
            w = np.linalg.solve(Xb.T @ Xb + 1.0 * np.eye(Xb.shape[1]), Xb.T @ ytr.astype(np.float64))
            pred = lambda X: np.maximum(np.c_[X, np.ones(len(X))].astype(np.float64) @ w, 0)
            n_params = w.size
        else:
            model = tf.keras.Sequential(
                [tf.keras.layers.Input((Xtr.shape[1],))]
                + [tf.keras.layers.Dense(h, activation="relu") for h in hidden]
                + [tf.keras.layers.Dense(1, activation="softplus")]  # never below zero
            )
            model.compile(optimizer=tf.keras.optimizers.Adam(1e-3), loss="mae")
            model.fit(Xtr, ytr, validation_data=(Xva, yva), epochs=12, batch_size=4096, verbose=0,
                      callbacks=[tf.keras.callbacks.EarlyStopping(patience=2, restore_best_weights=True)])
            pred = lambda X: model.predict(X, batch_size=65536, verbose=0)[:, 0]
            n_params = model.count_params()
        p_te = pred(Xte)
        r = {"test_mae_2024": mae(p_te, yte), "val_mae_dec2023": mae(pred(Xva), yva),
             "params": int(n_params), "inputs": int(Xtr.shape[1])}
        results[name] = r
        print(name, json.dumps(r), f"({time.time() - t0:.0f}s)", flush=True)
        return p_te.reshape(len(test_h), N)

    fit_eval("ridge", True, 0)
    fit_eval("mlp_no_graph", False, (32, 16))
    p_best = fit_eval("mlp", True, (32, 16))

    # Keep the best model's April 2024 predictions for the time lapse.
    april = np.array([i for i, h in enumerate(test_h) if Y.index[h].month == 4])
    np.save(os.path.join(OUT, "april_pred_small.npy"), p_best[april].astype(np.float32))
    np.save(os.path.join(OUT, "april_actual.npy"), V[test_h][april].astype(np.float32))
    pa, aa = p_best[april], V[test_h][april]
    results["april_mlp_mae"] = mae(pa, aa)
    results["april_same_hour_yesterday_mae"] = mae(V[test_h - 24][april], aa)
    results["april_same_hour_last_week_mae"] = mae(V[test_h - 168][april], aa)
    results["april_dstgcn_mae"] = 0.0854  # from the earlier export
    with open(os.path.join(OUT, "results.json"), "w") as f:
        json.dump(results, f, indent=2)
    print("april:", {k: v for k, v in results.items() if k.startswith("april")}, flush=True)
    print(f"done in {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
