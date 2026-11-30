/**
 * SoundCloud's own player for a profile or track: a list of the tracks,
 * playable on the page, tinted in the site's red pen. A plain iframe, so no
 * script loads until it's on screen.
 */
export function SoundCloudEmbed({ url, title }: { url: string; title: string }) {
  const params = new URLSearchParams({
    url,
    color: "#c8352b",
    auto_play: "false",
    hide_related: "true",
    show_comments: "false",
    show_user: "true",
    show_reposts: "false",
    visual: "false",
  });
  return (
    <div className="soundcloud-embed">
      <iframe title={title} src={`https://w.soundcloud.com/player/?${params}`} loading="lazy" allow="autoplay" />
    </div>
  );
}
