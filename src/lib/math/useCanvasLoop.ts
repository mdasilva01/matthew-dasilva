"use client";

import { useEffect, useRef, useState } from "react";

export type DrawArgs = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  t: number;
  dt: number;
};

type Options = {
  /** t moves forward at this many "t-units" per second. */
  speed: number;
  /** true: t bounces 0<->1 forever. false: t runs once and stops at 1. */
  pingPong?: boolean;
  /** playing=false freezes t (still redraws on resize). */
  playing?: boolean;
  /**
   * When set, each frame is drawn over a translucent fill of this CSS color
   * instead of being cleared — leaves fading trails, useful for the
   * transition's "cool patterns" look. Omit for a crisp full clear.
   */
  trailColor?: string;
  /** Fired once when t reaches 1 while pingPong is false (one-shot runs). */
  onDone?: () => void;
  /**
   * With pingPong, run exactly one forward-then-back cycle (0->1->0) and
   * freeze at 0 instead of oscillating forever — fires onDone when that
   * cycle completes. Toggling `playing` false->true starts a fresh cycle
   * from 0. No effect when pingPong is false.
   */
  oneShotRoundTrip?: boolean;
};

/**
 * Drives a canvas render loop and hands the draw callback a normalized
 * t in [0, 1]. Handles resize + devicePixelRatio scaling.
 */
export function useCanvasLoop(
  draw: (args: DrawArgs) => void,
  { speed, pingPong = true, playing = true, trailColor, onDone, oneShotRoundTrip = false }: Options
) {
  // A state-backed callback ref (not a plain useRef) so the setup effect
  // below actually reruns when the canvas element attaches — with a plain
  // ref, a canvas that mounts on a LATER render (e.g. behind a portal that
  // only appears post-mount, to stay SSR-safe) would attach after this
  // effect already ran once against `null` and skipped setup entirely,
  // since refs don't trigger effects the way state does.
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);
  const directionRef = useRef(1);
  const lastTimeRef = useRef<number | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const doneFiredRef = useRef(false);
  const hasPeakedRef = useRef(false);
  const roundTripDoneRef = useRef(false);
  const prevPlayingRef = useRef(playing);

  useEffect(() => {
    const canvas = canvasEl;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // A fresh "Play" click (false -> true) after a completed one-shot cycle
    // starts that cycle over from scratch, rather than sitting frozen at 0.
    if (oneShotRoundTrip && playing && !prevPlayingRef.current) {
      tRef.current = 0;
      directionRef.current = 1;
      hasPeakedRef.current = false;
      roundTripDoneRef.current = false;
      doneFiredRef.current = false;
    }
    prevPlayingRef.current = playing;

    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const frame = (time: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const dt = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      if (playing && !(oneShotRoundTrip && roundTripDoneRef.current)) {
        tRef.current += dt * speed * directionRef.current;
        if (pingPong) {
          if (tRef.current >= 1) {
            tRef.current = 1;
            directionRef.current = -1;
            hasPeakedRef.current = true;
          } else if (tRef.current <= 0) {
            tRef.current = 0;
            if (oneShotRoundTrip && hasPeakedRef.current) {
              roundTripDoneRef.current = true;
              if (!doneFiredRef.current) {
                doneFiredRef.current = true;
                onDoneRef.current?.();
              }
            } else {
              directionRef.current = 1;
            }
          }
        } else {
          tRef.current = Math.min(1, tRef.current);
          if (tRef.current >= 1 && !doneFiredRef.current) {
            doneFiredRef.current = true;
            onDoneRef.current?.();
          }
        }
      }

      if (trailColor) {
        ctx.fillStyle = trailColor;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
      drawRef.current({ ctx, width, height, t: tRef.current, dt });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      lastTimeRef.current = null;
    };
  }, [canvasEl, speed, pingPong, playing, trailColor, oneShotRoundTrip]);

  return setCanvasEl;
}
