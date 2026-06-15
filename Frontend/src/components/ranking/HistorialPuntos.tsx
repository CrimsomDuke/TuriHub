import type { HistorialEntry } from '../../types/Ranking';

interface Props {
  historial: HistorialEntry[];
}

export default function HistorialPuntos({ historial }: Props) {
  if (historial.length === 0) return null;

  return (
    <div className="historial-section">
      <h3>Mi historial de puntos</h3>
      <div className="historial-list">
        {historial.map((entry, i) => (
          <div key={i} className="historial-item">
            <div className="historial-desc">{entry.descripcion}</div>
            <div className="historial-meta">
              <span className="historial-fecha">
                {new Date(entry.fecha).toLocaleDateString('es-BO', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <span className="historial-puntos">+{entry.puntos} pts</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
