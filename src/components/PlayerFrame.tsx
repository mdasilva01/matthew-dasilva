"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Someone else's player, in an iframe that loads when it's near the screen.
 * It fades in slowly once it has loaded and its sheet has landed (globals.css,
 * .paper-player).
 */
export function PlayerFrame({ title, src, allow }: { title: string; src: string; allow: string }) {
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

  return <iframe ref={frame} className={isLoaded ? "is-loaded" : undefined} title={title} src={src} loading="lazy" allow={allow} onLoad={() => setIsLoaded(true)} />;
}
