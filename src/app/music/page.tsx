import { InstagramEmbed } from "@/components/InstagramEmbed";
import { PageFrame } from "@/components/PageFrame";
import { SoundCloudEmbed } from "@/components/SoundCloudEmbed";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { music } from "@/lib/content";

export const metadata = { title: "Music · Matthew DaSilva" };

export default function MusicPage() {
  return (
    <PageFrame href="/music">
      <p className="prose">{music.intro}</p>
      <h2 className="label section-label">Credits</h2>
      <div className="entry-list">
        {music.pieces.map((piece) => (
          <article key={piece.title} className="card entry">
            <p className="label">
              {piece.role}
              {piece.year && ` · ${piece.year}`}
            </p>
            <h3>{piece.title}</h3>
            <p className={piece.link || piece.playlists ? undefined : "hand"}>{piece.note}</p>
            {piece.playlists?.map((playlist) => (
              <SpotifyEmbed key={playlist.href} url={playlist.href} title={`${playlist.title} on Spotify`} />
            ))}
            {piece.link && piece.embed === "instagram" && <InstagramEmbed url={piece.link.href} label={piece.link.label} />}
            {piece.link && piece.embed === "soundcloud" && <SoundCloudEmbed url={piece.link.href} title={`${piece.title} on SoundCloud`} />}
            {piece.link && !piece.embed && (
              <p className="entry-link">
                <a href={piece.link.href} target="_blank" rel="noopener noreferrer" className="label pen-underline">
                  {piece.link.label} ↗
                </a>
              </p>
            )}
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
