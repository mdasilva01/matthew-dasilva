"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { ProjectPage } from "@/lib/content";

// Every station in November 2026, an hour at a time: a dot for how busy it was, a
// ring for the forecast. The files in public/subway/ are packed by
// docs/subway-experiments/pack_map.py: riders at each station, for the hours from
// a week before November to its end, then each model's forecasts for November.
// Dots and rings are shares of the station's range in 2023; the numbers are riders.
const STATIONS = 426;
const WEEK = 168;
const HOURS = 720;
const [WIDTH, HEIGHT] = [340, 450];
/** Monday November 16th at 8 am, the hour drawn in map.svg. */
const START = 15 * 24 + 8;

type Station = [name: string, lines: string, x: number, y: number, range: number];
type Data = {
  track: string;
  stations: Station[];
  /** Riders, by hour and then station: what they were, then each forecast. */
  riders: Int32Array;
  /** All the stations' together, by hour. */
  totals: number[];
};

/** Unzips november.bin: 16-bit numbers, all their low bytes and then all their high ones. */
async function unpack(response: Response): Promise<Pick<Data, "riders" | "totals">> {
  const bytes = new Uint8Array(await new Response(response.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const count = bytes.length / 2;
  const riders = new Int32Array(count);
  const known = (WEEK + HOURS) * STATIONS;
  for (let i = 0; i < count; i++) {
    riders[i] = ((bytes[i] | (bytes[count + i] << 8)) << 16) >> 16;
    // Forecasts are packed as how far off they are.
    if (i >= known) riders[i] += riders[WEEK * STATIONS + ((i - known) % (HOURS * STATIONS))];
  }
  const totals = Array.from({ length: count / STATIONS }, (_, hour) => riders.subarray(hour * STATIONS, (hour + 1) * STATIONS).reduce((sum, each) => sum + each, 0));
  return { riders, totals };
}

const written = (riders: number) => riders.toLocaleString("en");

/** From November 1st 2026, a Sunday. */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const clock = (hour: number) => {
  const h = hour % 24;
  return `${DAYS[Math.floor(hour / 24) % 7]} Nov ${Math.floor(hour / 24) + 1}, ${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
};

export function SubwayFigure({ title, note, labels, slider, isCopy = false }: ProjectPage["figure"] & { isCopy?: boolean }) {
  const [play, pause, missLabel, ...others] = labels;
  // The models, in the order they're packed, then "last week".
  const [forecasts, [everyone, anyone, actualLabel, forecastLabel, offLabel, line]] = [others.slice(0, -6), others.slice(-6)];
  const [data, setData] = useState<Data | null>(null);
  const [hour, setHour] = useState(START);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shown, setShown] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (isCopy) return;
    let isGone = false;
    Promise.all([fetch("/subway/stations.json").then((r) => r.json()), fetch("/subway/november.bin").then(unpack)]).then(
      ([map, counts]) => !isGone && setData({ ...map, ...counts }),
      () => {},
    );
    return () => {
      isGone = true;
    };
  }, [isCopy]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => setHour((now) => (now + 1) % HOURS), 160);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Riders in an hour, at one station or (null) all of them.
  const ridersAt = (row: number, station: number | null) => (station === null ? data!.totals[row] : data!.riders[row * STATIONS + station]);
  const actual = (at: number, station: number | null) => ridersAt(WEEK + at, station);
  const start = shown === forecasts.length - 1 ? 0 : WEEK + HOURS * (shown + 1);
  const forecast = (at: number, station: number | null) => ridersAt(start + at, station);

  const circles = (value: (at: number, station: number) => number) =>
    data!.stations
      .map(([, , x, y, range], i) => {
        const r = (4.6 * Math.sqrt(Math.min(1.275, value(hour, i) / range))).toFixed(1);
        return `M${x} ${y}m-${r} 0a${r} ${r} 0 1 0 ${Number(r) * 2} 0a${r} ${r} 0 1 0 -${Number(r) * 2} 0`;
      })
      .join("");

  const pick = (event: MouseEvent<SVGSVGElement>) => {
    if (!data) return;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const far = data.stations.map(([, , sx, sy]) => Math.hypot(sx - x, sy - y));
    const nearest = far.indexOf(Math.min(...far));
    setPicked(far[nearest] < 14 ? nearest : null);
  };

  const day = Math.floor(hour / 24) * 24;
  // Up to the station's range, or the month's busiest hour for all of them, or higher if the day goes past it.
  const usual = !data ? 1 : picked === null ? Math.max(...data.totals.slice(WEEK, WEEK + HOURS)) : data.stations[picked][4];
  const most = !data ? 1 : Math.max(usual, ...Array.from({ length: 24 }, (_, h) => Math.max(actual(day + h, picked), forecast(day + h, picked))));
  const curve = (value: (at: number, station: number | null) => number) =>
    Array.from({ length: 24 }, (_, h) => `${h ? "L" : "M"}${(4 + (h / 23) * 112).toFixed(1)} ${(48 - (value(day + h, picked) / most) * 42).toFixed(1)}`).join("");
  let miss = 0;
  if (data) for (let i = 0; i < STATIONS; i++) miss += Math.abs(actual(hour, i) - forecast(hour, i)) / STATIONS;

  return (
    <section className="paper subway-figure">
      <h2>{title}</h2>
      <div className="subway-map" data-live="map" style={data ? undefined : { backgroundImage: "url(/subway/map.svg)" }}>
        {data && (
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" onClick={pick}>
            <path d={data.track} className="is-track" data-subpaths />
            <path d={circles(actual)} className="is-dot" data-subpaths />
            <path d={circles(forecast)} className="is-ring" data-subpaths />
            {picked !== null && <circle cx={data.stations[picked][2]} cy={data.stations[picked][3]} r={9} className="is-picked" />}
          </svg>
        )}
        {data && (
          <div className="subway-station">
            <b>{picked === null ? everyone : data.stations[picked][0]}</b>
            {picked !== null && <span className="label">{data.stations[picked][1]}</span>}
            <svg viewBox="0 0 120 52" aria-hidden="true">
              <path d={`M${(4 + ((hour % 24) / 23) * 112).toFixed(1)} 4V50`} className="is-track" />
              <path d={curve(actual)} className="is-actual" />
              <path d={curve(forecast)} className="is-ring" />
            </svg>
            <dl>
              <dt>{actualLabel}</dt>
              <dd>{written(actual(hour, picked))}</dd>
              <dt>{forecastLabel}</dt>
              <dd className="is-red">{written(forecast(hour, picked))}</dd>
              <dt>{offLabel}</dt>
              <dd>{written(Math.abs(actual(hour, picked) - forecast(hour, picked)))}</dd>
            </dl>
          </div>
        )}
      </div>
      <div className="subway-time" data-live="time">
        <button type="button" onClick={() => setIsPlaying(!isPlaying)} aria-label={isPlaying ? pause : play} disabled={!data}>
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d={isPlaying ? "M 2 2 H 4.2 V 8 H 2 Z M 5.8 2 H 8 V 8 H 5.8 Z" : "M 2.5 1.5 L 8.5 5 L 2.5 8.5 Z"} />
          </svg>
        </button>
        <div>
          <p>
            <b>{clock(hour)}</b>
            <span>{data ? missLabel.replace("0", written(Math.round(miss))) : ""}</span>
          </p>
          <input
            type="range"
            min={0}
            max={HOURS - 1}
            value={hour}
            aria-label={slider}
            aria-valuetext={clock(hour)}
            disabled={!data}
            onChange={(event) => {
              setIsPlaying(false);
              setHour(Number(event.target.value));
            }}
          />
        </div>
      </div>
      <div className="subway-options" data-live="options">
        {forecasts.map((label, i) => (
          <button key={label} type="button" aria-pressed={shown === i} onClick={() => setShown(i)}>
            {label}
          </button>
        ))}
        <select aria-label={everyone} value={picked ?? ""} disabled={!data} onChange={(event) => setPicked(event.target.value === "" ? null : Number(event.target.value))}>
          <option value="">{everyone}</option>
          {data?.stations
            .map(([name, lines], i) => ({ i, label: `${name} (${lines})` }))
            .sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }))
            .map(({ i, label }) => (
              <option key={i} value={i}>
                {label}
              </option>
            ))}
        </select>
        <button
          type="button"
          className="is-random"
          aria-label={anyone}
          title={anyone}
          disabled={!data}
          onClick={() => {
            // Any but the one it's on.
            const next = Math.floor(Math.random() * (picked === null ? STATIONS : STATIONS - 1));
            setPicked(picked !== null && next >= picked ? next + 1 : next);
          }}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1 4.5H4L10 11.5H14M1 11.5H4L5.7 9.5M8.3 6.5L10 4.5H14M12 2.5L14 4.5L12 6.5M12 9.5L14 11.5L12 13.5" />
          </svg>
        </button>
      </div>
      <p>{line}</p>
      <p className="hand">{note}</p>
    </section>
  );
}
