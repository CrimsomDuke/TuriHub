import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchRankingPaquetes, setFiltroPaquete } from '../../store/rankingSlice';
import type { FiltroPaquete } from '../../types/Ranking';

const FILTROS: { id: FiltroPaquete; label: string }[] = [
  { id: 'popularidad', label: 'Más populares' },
  { id: 'reservas', label: 'Más reservados' },
  { id: 'valorados', label: 'Mejor valorados' },
  { id: 'tendencias', label: 'Tendencias' },
];

export default function RankingPaquetes() {
  const dispatch = useAppDispatch();
  const { rankingPaquetes, filtroPaquete, loadingPaquetes } = useAppSelector((s) => s.ranking);

  useEffect(() => {
    dispatch(fetchRankingPaquetes(filtroPaquete));
  }, [dispatch, filtroPaquete]);

  return (
    <div className="ranking-section">
      <h2 className="ranking-section-title">🗺️ Ranking de Paquetes Turísticos</h2>

      <div className="ranking-tabs">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            className={`ranking-tab ${filtroPaquete === f.id ? 'active' : ''}`}
            onClick={() => dispatch(setFiltroPaquete(f.id))}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loadingPaquetes && <div className="ranking-loading">Cargando ranking de paquetes...</div>}

      {!loadingPaquetes && rankingPaquetes.length === 0 && (
        <div className="ranking-empty">Aún no hay datos de paquetes.</div>
      )}

      {!loadingPaquetes && rankingPaquetes.length > 0 && (
        <div className="ranking-table-wrap">
          <table className="ranking-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Paquete</th>
                <th>Tipo</th>
                <th>Reservas</th>
                <th>Calificación</th>
                <th>Puntuación</th>
              </tr>
            </thead>
            <tbody>
              {rankingPaquetes.map((p) => (
                <tr key={p.paqueteId}>
                  <td className="ranking-pos">
                    {p.posicion === 1 ? '🥇' : p.posicion === 2 ? '🥈' : p.posicion === 3 ? '🥉' : `#${p.posicion}`}
                  </td>
                  <td>{p.titulo}</td>
                  <td>
                    <span className="tipo-turismo-badge">{p.tipoTurismo}</span>
                  </td>
                  <td>{p.totalReservas}</td>
                  <td>
                    {p.calificacionPromedio > 0
                      ? `⭐ ${p.calificacionPromedio.toFixed(1)}`
                      : '—'}
                  </td>
                  <td>{Math.round(p.puntuacionPopularidad)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
