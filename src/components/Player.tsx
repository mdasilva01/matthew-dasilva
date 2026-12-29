"use client";

import { useEffect, useRef, useState } from "react";

/** SoundCloud's as a plain list of the tracks, tinted in the site's red pen. */
const SOUNDCLOUD = { color: "#c8352b", auto_play: "false", hide_related: "true", show_comments: "false", show_user: "true", show_reposts: "false", visual: "false" };

/** Each site's own player for a link to it: a playlist, a profile or track, a post. */
const kinds = {
  spotify: {
    srcOf: (url: string) => `https://open.spotify.com/embed/playlist/${new URL(url).pathname.split("/").pop()}?theme=0`,
    allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture",
  },
  soundcloud: {
    srcOf: (url: string) => `https://w.soundcloud.com/player/?${new URLSearchParams({ url, ...SOUNDCLOUD })}`,
    allow: "autoplay",
  },
  instagram: {
    srcOf: (url: string) => `${url}embed/`,
    allow: "autoplay; clipboard-write; encrypted-media; picture-in-picture",
  },
};

/**
 * Someone else's player, in a plain iframe that loads when it's near the screen.
 * It fades in slowly once it has loaded and its sheet has landed (globals.css,
 * .paper-player).
 */
export function Player({ kind, url, title }: { kind: keyof typeof kinds; url: string; title: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (isLoaded) return;
    // Its load can go unheard, so look too: another site's page can't be read, a blank one can.
    const check = setInterval(() => {
      if (frame.current && !frame.current.contentDocument) setIsLoaded(true);
    }, 500);
    return () => clearInterval(check);
  }, [isLoaded]);

  const { srcOf, allow } = kinds[kind];
  return <iframe ref={frame} className={isLoaded ? "is-loaded" : undefined} title={title} src={srcOf(url)} loading="lazy" allow={allow} onLoad={() => setIsLoaded(true)} />;
}
