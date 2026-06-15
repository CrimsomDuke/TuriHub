import type { RankingEntry } from '../../types/Ranking';

interface RankingTableProps {
  entries: RankingEntry[];
  skipTop3?: boolean;
}

export default function RankingTable({ entries, skipTop3 = true }: RankingTableProps) {
  const rows = skipTop3 ? entries.filter((e) => e.posicion > 3) : entries;

  if (rows.length === 0 && entries.length === 0) {
    return <div className="ranking-empty">Aún no hay participantes en el ranking.</div>;
  }

  return (
    <div className="ranking-table-wrap">
      <table className="ranking-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Viajero</th>
            <th>Puntos</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((entry) => (
            <tr key={entry.userId}>
              <td className={`ranking-pos ${entry.posicion <= 3 ? 'top3' : ''}`}>
                {entry.posicion <= 3 ? ['🥇', '🥈', '🥉'][entry.posicion - 1] : entry.posicion}
              </td>
              <td>
                <strong>{entry.firstName} {entry.lastName}</strong>
                <br />
                <small style={{ color: '#9ca3af' }}>@{entry.username}</small>
              </td>
              <td><strong>{entry.puntos}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
