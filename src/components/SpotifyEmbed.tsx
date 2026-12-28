import { PlayerFrame } from "./PlayerFrame";

/**
 * Spotify's own compact player for a playlist, playable on the page. A plain
 * iframe, loaded lazily, so nothing from Spotify loads until it's on screen.
 */
export function SpotifyEmbed({ url, title }: { url: string; title: string }) {
  const id = new URL(url).pathname.split("/").pop();
  return (
    <PlayerFrame
      title={title}
      src={`https://open.spotify.com/embed/playlist/${id}?theme=0`}
     
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
    />
  );
}
