import { vocalReleases } from "./vocals";
const songs = [
  ["My Little Universe", "Afro-fusion", "Curious"],
  ["No Ordinary Girl", "Afrobeats", "Defiant"],
  ["Somewhere in Lagos", "Afro-soul", "Nostalgic"],
  ["Still Becoming", "Emotional pop", "Vulnerable"],
  ["After Midnight", "R&B", "Intimate"],
  ["Grace Found Me", "Afro-gospel", "Grateful"],
  ["Beyond the Stars", "Alternative pop", "Restless"],
  ["No Limits", "Amapiano", "Exuberant"],
  ["Made of More", "Soul", "Resolute"],
  ["Until We Meet Again", "Acoustic pop", "Bittersweet"],
];
export function Album() {
  return (
    <details className="debut">
      <summary>
        <img src="/records/universe.webp" alt="" />
        <span>
          <small>MOYIN AMG ORIGINALS</small>
          <em>Somewhere in My Universe</em>
          <small>Debut album concept · View tracklist</small>
        </span>
      </summary>
      {!vocalReleases.length && (
        <p>In development. Vocal recordings are not yet available.</p>
      )}
      {songs.map(([title, genre, mood]) => (
        <div key={title}>
          <b>{title}</b>
          <small>
            {genre} · {mood}
          </small>
        </div>
      ))}
    </details>
  );
}
