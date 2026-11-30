"use client";

import Script from "next/script";
import { useEffect } from "react";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

/**
 * An Instagram post played on the page, using Instagram's own embed: a
 * placeholder quote that their script turns into the player (and sizes to
 * fit). Without the script it stays a plain link to the post.
 */
export function InstagramEmbed({ url, label }: { url: string; label: string }) {
  // The script only runs once per visit; on later visits to this page (in-app
  // navigation) it has to be asked to fill in new placeholders.
  useEffect(() => {
    window.instgrm?.Embeds.process();
  }, [url]);

  return (
    <div className="instagram-embed">
      <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14">
        <a href={url} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      </blockquote>
      <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" onLoad={() => window.instgrm?.Embeds.process()} />
    </div>
  );
}
