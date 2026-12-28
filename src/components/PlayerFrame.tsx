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
    // It may have loaded before React was listening: another site's page can't be read, a blank one can.
    const check = setTimeout(() => {
      if (frame.current && !frame.current.contentDocument) setIsLoaded(true);
    }, 0);
    return () => clearTimeout(check);
  }, []);

  return <iframe ref={frame} className={isLoaded ? "is-loaded" : undefined} title={title} src={src} loading="lazy" allow={allow} onLoad={() => setIsLoaded(true)} />;
}
