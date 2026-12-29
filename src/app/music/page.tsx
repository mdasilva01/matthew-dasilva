import { BoardPage, Entry, Note } from "@/components/BoardPage";
import { OutLink } from "@/components/links";
import type { Block } from "@/components/PageBoard";
import { Player } from "@/components/Player";
import { music, type MusicPiece } from "@/lib/content";

export const metadata = { title: "Music" };

/** `isCopy`: for the squares that turn, with blank paper where the players go. */
function Piece({ piece, isCopy = false }: { piece: MusicPiece; isCopy?: boolean }) {
  const { link, embed, playlists } = piece;
  return (
    <Entry label={[piece.role, piece.year].filter(Boolean).join(" · ")} title={piece.title}>
      {piece.note && <p className={link || playlists ? undefined : "hand"}>{piece.note}</p>}
      {(playlists || embed) && (
        <div className="paper-player">
          {!isCopy && playlists?.map((playlist) => <Player key={playlist.href} kind="spotify" url={playlist.href} title={`${playlist.title} on Spotify`} />)}
          {!isCopy && link && embed && <Player kind={embed} url={link.href} title={embed === "instagram" ? link.label : `${piece.title} on SoundCloud`} />}
        </div>
      )}
      {link && !embed && (
        <p className="paper-links">
          <OutLink {...link} />
        </p>
      )}
    </Entry>
  );
}

export default function MusicPage() {
  const intro: Block[] = music.intro ? [{ key: "intro", side: "left", rows: 2, content: <Note>{music.intro}</Note> }] : [];
  const pieces = music.pieces.map((piece, index): Block => {
    const hasPlayer = Boolean(piece.playlists || piece.embed);
    // The first is on the left, under the intro if there is one; the rest are on the right.
    const side = index === 0 ? "left" : "right";
    return { key: piece.title, side, rows: hasPlayer ? 10 : 3, content: <Piece piece={piece} />, copy: <Piece piece={piece} isCopy /> };
  });
  return <BoardPage href="/music" blocks={[...intro, ...pieces]} />;
}
