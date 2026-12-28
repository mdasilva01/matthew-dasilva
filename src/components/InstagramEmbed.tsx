import { PlayerFrame } from "./PlayerFrame";

/** An Instagram post in Instagram's own player, playable on the page. A plain iframe, loaded lazily. */
export function InstagramEmbed({ url, label }: { url: string; label: string }) {
  return <PlayerFrame title={label} src={`${url}embed/`} allow="autoplay; clipboard-write; encrypted-media; picture-in-picture" />;
}
