import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Paquete } from '../types/Paquete';
import type { GroupedReservation } from '../services/reservationService';
import { API_BASE_URL, resolveImageUrl } from '../services/url';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchUserReservations } from '../store/reservationSlice';
import { fetchCurrentUser } from '../store/authSlice';
import '../styles/my-reservations.css';

type ReservationWithPackage = GroupedReservation & { paquete?: Paquete; expanded?: boolean };

export default function MyReservations() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { reservations: baseReservations, loading, error } = useAppSelector(
    (state) => state.reservation
  );
  const [reservations, setReservations] = useState<ReservationWithPackage[]>([]);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      dispatch(fetchUserReservations(user.id));
    }
  }, [user, dispatch]);

  useEffect(() => {
    async function enrichReservations() {
      if (baseReservations.length === 0) { setReservations([]); return; }
      const token = localStorage.getItem('token');
      const enriched = await Promise.all(
        baseReservations.map(async (reservation) => {
          try {
            const paqueteRes = await fetch(`${API_BASE_URL}/api/paquetes/${reservation.paqueteId}`, {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });
            if (!paqueteRes.ok) return { ...reservation, expanded: false };
            const paqueteJson = await paqueteRes.json();
            const paquete = paqueteJson?.data;
            if (!paquete) return { ...reservation, expanded: false };

            const fotosRes = await fetch(`${API_BASE_URL}/api/paquetes/${reservation.paqueteId}/fotos`, {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });
            if (fotosRes.ok) {
              const fotosJson = await fotosRes.json();
              const imagePath = fotosJson?.content?.[0]?.imagePath ?? null;
              paquete.imageUrl = resolveImageUrl(imagePath);
            }
            return { ...reservation, paquete, expanded: false };
          } catch {
            return { ...reservation, expanded: false };
          }
        })
      );
      setReservations(enriched);
    }
    enrichReservations();
  }, [baseReservations]);

  const toggleExpanded = (paqueteId: number) => {
    setReservations((prev) =>
      prev.map((r) => (r.paqueteId === paqueteId ? { ...r, expanded: !r.expanded } : r))
    );
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch { return dateString; }
  };

  if (loading) {
    return <div className="my-reservations"><h2>Mis Reservas</h2><p>Cargando reservas...</p></div>;
  }
  if (error) {
    return <div className="my-reservations"><h2>Mis Reservas</h2><p className="error-message">{error}</p></div>;
  }
  if (reservations.length === 0) {
    return (
      <div className="my-reservations">
        <h2>Mis Reservas</h2>
        <p className="empty-message">No tienes reservas aún. ¡Explora nuestros paquetes!</p>
      </div>
    );
  }

  return (
    <div className="my-reservations">
      <h2>Mis Reservas ({reservations.length})</h2>
      <div className="reservations-grid">
        {reservations.map((reservation) => {
          const paquete = reservation.paquete;
          const imageUrl = paquete?.imageUrl || '/placeholder.jpg';
          return (
            <div key={reservation.paqueteId} className="reservation-card">
              <div className="reservation-image">
                <img
                  src={imageUrl}
                  alt={paquete?.titulo || 'Paquete'}
                  onError={(e) => ((e.target as HTMLImageElement).src = '/placeholder.jpg')}
                />
              </div>
              <div className="reservation-content">
                <h3>{paquete?.titulo || `Paquete #${reservation.paqueteId}`}</h3>
                <div className="reservation-details">
                  <p className="participant-count">
                    <strong>👥 Participantes:</strong> {reservation.totalParticipantes}
                  </p>
                  <p className="reservation-date">
                    <strong>📅 Reservado el:</strong> {formatDate(reservation.fechaRegistro)}
                  </p>
                  {paquete?.fechaInicio && (
                    <p className="package-date">
                      <strong>🗓️ Fecha del tour:</strong> {formatDate(paquete.fechaInicio)}
                    </p>
                  )}
                </div>

                {reservation.expanded && (
                  <div className="participants-list">
                    <h4>Lista de participantes:</h4>
                    {reservation.participantes.map((participante, idx) => (
                      <div key={participante.id} className="participant-item">
                        <span className="participant-number">{idx + 1}.</span>
                        <div className="participant-info">
                          <p className="participant-name">{participante.nombreParticipante}</p>
                          <p className="participant-ci">CI: {participante.ciParticipante}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="reservation-actions">
                  <button
                    className="toggle-participants-btn"
                    onClick={() => toggleExpanded(reservation.paqueteId)}
                  >
                    {reservation.expanded ? '▲ Ocultar participantes' : '▼ Ver participantes'}
                  </button>
                  <Link to={`/paquete/${reservation.paqueteId}`} className="view-details-btn">
                    Ver paquete →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
