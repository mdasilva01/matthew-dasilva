"use client";

import { useEffect, useRef, useState } from "react";
import { Figure, PlayButton, type FigureProps } from "./Figure";
import { waves } from "./foliageWaves";

// Four random sounds, each walked toward a word, to listen to: a row for each
// walk, a square for each stop on the way.
// What each row is called is in copy.html; these are the clips' own names.
const WALKS = ["balanced", "neutral", "still", "buzzy"];
const STOPS = [0, 50, 75, 100];
const clipOf = (word: string, stop: number) => `${word}-${stop}`;

const [WIDTH, HEIGHT] = [330, 72];
type Square = { word: string; stop: number };
/** Where it was left, so the squares that turn over show the same thing. */
let latest: Square = { word: WALKS[0], stop: 0 };

export function FoliageFigure({ title, note, labels, slider, sounds = [] }: FigureProps) {
  const [shown, setShown] = useState(() => latest);
  /** How far through the clip it is, from 0 to 1; null when nothing's playing. */
  const [time, setTime] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const frame = useRef(0);

  const stop = () => {
    cancelAnimationFrame(frame.current);
    audio.current?.pause();
    audio.current = null;
  };
  useEffect(() => stop, []);
  useEffect(() => {
    latest = shown;
  }, [shown]);

  const play = (square: Square) => {
    const again = time !== null && shown.word === square.word && shown.stop === square.stop;
    stop();
    setTime(null);
    setShown(square);
    if (again) return;
    const clip = new Audio(`/foliage/${clipOf(square.word, square.stop)}.m4a`);
    audio.current = clip;
    const tick = () => {
      if (audio.current !== clip) return;
      if (clip.ended) return setTime(null);
      setTime(clip.currentTime / (clip.duration || Infinity));
      frame.current = requestAnimationFrame(tick);
    };
    clip.play().then(tick, () => audio.current === clip && setTime(null));
  };

  const wave = waves[clipOf(shown.word, shown.stop)];
  const gap = WIDTH / wave.length;
  return (
    <Figure title={title} note={note} className="foliage-figure">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        {wave.map((height, i) => {
          const half = Math.max(0.6, (height / 100) * (HEIGHT / 2 - 1));
          const isPlayed = time !== null && i / wave.length <= time;
          return <path key={i} d={`M ${((i + 0.5) * gap).toFixed(2)} ${(HEIGHT / 2 - half).toFixed(1)} V ${(HEIGHT / 2 + half).toFixed(1)}`} className={isPlayed ? "is-red" : undefined} />;
        })}
      </svg>
      <div className="foliage-grid" role="group" aria-label={slider}>
        <span />
        {STOPS.map((each, i) => (
          <span key={each} className="label" aria-hidden="true">
            {labels[i]}
          </span>
        ))}
        {WALKS.map((word, row) => {
          const [name, type = ""] = (sounds[row] ?? word).split(",").map((part) => part.trim());
          return [
            <span key={word} className="grid-letters foliage-word" aria-hidden="true">
              {name}
              <span className="label">{type}</span>
            </span>,
            ...STOPS.map((each) => {
              const isShown = shown.word === word && shown.stop === each;
              const isPlaying = isShown && time !== null;
              return (
                <PlayButton
                  key={`${word}-${each}`}
                  icon={isPlaying ? "stop" : "play"}
                  isShown={isShown}
                  label={`${isPlaying ? "Stop" : "Play"}: ${each ? `${type}, ${each}% of the way to ${name}` : `${type}, the random start of the walk to ${name}`}`}
                  onClick={() => play({ word, stop: each })}
                />
              );
            }),
          ];
        })}
      </div>
      <p>{labels[4]}</p>
    </Figure>
  );
}
