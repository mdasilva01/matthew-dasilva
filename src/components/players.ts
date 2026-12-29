// Someone else's players (Player.tsx) can't be cut into squares, so as they
// fade in on paper that has landed, they fade out again before it turns over,
// just as slowly (globals.css, .paper-player).
//
// Only ever used in the browser.

import { pageNow } from "./page";

const players = () => [...(pageNow()?.querySelectorAll<HTMLElement>(".paper-player iframe") ?? [])];

/** Fades them out. Returns how long that takes in ms: 0 if there are none to be seen. */
export function fadePlayers(): number {
  // One that's still fading in takes only as long to go as it has been coming.
  const times = players().map((player) => {
    const { top, bottom, width } = player.getBoundingClientRect();
    const { opacity, transitionDuration } = getComputedStyle(player);
    return width && bottom > 0 && top < window.innerHeight ? Number(opacity) * parseFloat(transitionDuration) * 1000 : 0;
  });
  players().forEach((player) => (player.dataset.leaving = ""));
  return Math.max(0, ...times);
}

/** Brings them back, if the page isn't being left after all. */
export const showPlayers = () => players().forEach((player) => delete player.dataset.leaving);
