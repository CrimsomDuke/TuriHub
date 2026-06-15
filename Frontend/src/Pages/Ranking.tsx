import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import RankingPodium from '../components/ranking/RankingPodium';
import RankingTable from '../components/ranking/RankingTable';
import LogrosGrid from '../components/ranking/LogrosGrid';
import HistorialPuntos from '../components/ranking/HistorialPuntos';
import RankingPaquetes from '../components/ranking/RankingPaquetes';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchHistorial,
  fetchLogros,
  fetchMiPosicion,
  fetchRanking,
  fetchTemporadas,
  setTemporadaSeleccionada,
} from '../store/rankingSlice';
import { fetchCurrentUser } from '../store/authSlice';
import '../styles/ranking.css';

export default function Ranking() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const {
    ranking,
    temporadas,
    temporadaSeleccionadaId,
    temporadasLoaded,
    miPosicion,
    logros,
    historial,
    loading,
    error,
  } = useAppSelector((state) => state.ranking);

  const temporadaActiva = temporadas.find((t) => t.id === temporadaSeleccionadaId);

  useEffect(() => {
    dispatch(fetchTemporadas());
    if (localStorage.getItem('token')) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch]);

  useEffect(() => {
    if (!temporadasLoaded) return;
    dispatch(fetchRanking({ temporadaId: temporadaSeleccionadaId }));
  }, [dispatch, temporadaSeleccionadaId, temporadasLoaded]);

  useEffect(() => {
    if (user) {
      dispatch(fetchMiPosicion(user.id));
      dispatch(fetchLogros(user.id));
      dispatch(fetchHistorial(user.id));
    }
  }, [user, dispatch]);

  const top3 = ranking.filter((e) => e.posicion <= 3);

  return (
    <>
      <Header />
      <div className="ranking-page">
        <div className="ranking-header">
          <h1>🏆 Ranking de Viajeros</h1>
          <p>Compite, explora y comparte experiencias en Bolivia</p>
        </div>

        <div className="ranking-controls">
          <select
            value={temporadaSeleccionadaId ?? ''}
            onChange={(e) =>
              dispatch(setTemporadaSeleccionada(e.target.value ? Number(e.target.value) : null))
            }
            aria-label="Seleccionar temporada"
          >
            {temporadas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre} {t.activa ? '(Activa)' : ''}
              </option>
            ))}
          </select>
          {temporadaActiva && (
            <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
              Desde {new Date(temporadaActiva.fechaInicio).toLocaleDateString('es-BO')}
            </span>
          )}
        </div>

        {miPosicion && (
          <div className="mi-posicion-card">
            <h3>Tu posición en {miPosicion.temporadaNombre}</h3>
            <div className="mi-posicion-stats">
              <div className="mi-posicion-stat">
                <div className="value">#{miPosicion.posicion}</div>
                <div className="label">Puesto</div>
              </div>
              <div className="mi-posicion-stat">
                <div className="value">{miPosicion.puntosTotales}</div>
                <div className="label">Puntos totales</div>
              </div>
            </div>
          </div>
        )}

        {loading && <div className="ranking-loading">Cargando ranking...</div>}
        {error && <div className="ranking-error">{error}</div>}

        {!loading && !error && (
          <>
            <RankingPodium top3={top3} />
            <RankingTable entries={ranking} />
          </>
        )}

        {historial.length > 0 && <HistorialPuntos historial={historial} />}

        {logros.length > 0 && <LogrosGrid logros={logros} />}

        <RankingPaquetes />

        <p style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/home">← Volver a explorar paquetes</Link>
        </p>
      </div>
    </>
  );
}
