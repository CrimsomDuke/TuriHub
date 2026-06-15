import type { Logro } from '../../types/Ranking';

const ICON_MAP: Record<string, string> = {
  plane: '✈️',
  'map-pin': '📍',
  'message-circle': '💬',
  users: '👥',
  trophy: '🏆',
};

interface LogrosGridProps {
  logros: Logro[];
}

export default function LogrosGrid({ logros }: LogrosGridProps) {
  if (logros.length === 0) return null;

  return (
    <div>
      <h3 style={{ marginBottom: 4 }}>Logros y badges</h3>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: 16 }}>
        Desbloquea logros completando reservas, reseñas y metas de viaje
      </p>
      <div className="logros-grid">
        {logros.map((logro) => (
          <div
            key={logro.id}
            className={`logro-card ${logro.desbloqueado ? 'desbloqueado' : 'bloqueado'}`}
          >
            <div className="logro-icon">{ICON_MAP[logro.icono] || '🎖️'}</div>
            <div className="logro-nombre">{logro.nombre}</div>
            <div className="logro-desc">{logro.descripcion}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
