import type { RankingEntry } from '../../types/Ranking';

interface RankingPodiumProps {
  top3: RankingEntry[];
}

const BADGES = ['🥇', '🥈', '🥉'];

function getInitials(firstName: string, lastName: string) {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
}

export default function RankingPodium({ top3 }: RankingPodiumProps) {
  if (top3.length === 0) return null;

  const ordered = [
    top3.find((e) => e.posicion === 2),
    top3.find((e) => e.posicion === 1),
    top3.find((e) => e.posicion === 3),
  ].filter(Boolean) as RankingEntry[];

  const classMap: Record<number, string> = { 1: 'first', 2: 'second', 3: 'third' };

  return (
    <div className="ranking-podium">
      {ordered.map((entry) => (
        <div key={entry.userId} className={`podium-item ${classMap[entry.posicion]}`}>
          <div className="podium-badge">{BADGES[entry.posicion - 1]}</div>
          <div className="podium-avatar">
            {getInitials(entry.firstName, entry.lastName)}
          </div>
          <div className="podium-name">
            {entry.firstName} {entry.lastName}
          </div>
          <div className="podium-points">{entry.puntos} pts</div>
          <div className="podium-pedestal" />
        </div>
      ))}
    </div>
  );
}
