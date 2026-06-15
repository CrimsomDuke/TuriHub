import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addParticipant,
  createReservation,
  clearReservationFeedback,
  initReservationForm,
  removeParticipant,
  resetReservationForm,
  updateParticipant,
  fetchUserReservations,
} from '../store/reservationSlice';
import { fetchMiPosicion, fetchRanking, fetchLogros, fetchRankingPaquetes } from '../store/rankingSlice';
import { getMe } from '../services/user';
import '../styles/reserve-modal.css';

interface ReserveModalProps {
  paqueteId: number;
  paqueteTitulo: string;
  paquetePrecio: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function ReserveForm({
  paqueteId,
  paqueteTitulo,
  paquetePrecio,
  onClose,
  onSuccess,
}: Omit<ReserveModalProps, 'isOpen'>) {
  const dispatch = useAppDispatch();
  const { participants, submitting, error, successMessage } = useAppSelector(
    (state) => state.reservation
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await getMe();
        dispatch(initReservationForm({
          paqueteId,
          user: {
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            phoneNumber: user.phoneNumber || '',
          },
        }));
      } catch {
        dispatch(initReservationForm({ paqueteId }));
      }
    };
    loadUser();
    return () => {
      dispatch(clearReservationFeedback());
    };
  }, [dispatch, paqueteId]);

  const validateParticipants = (): boolean => {
    for (const p of participants) {
      if (!p.nombre?.trim() || !p.apellido?.trim() || !p.ciParticipante?.trim()) {
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateParticipants()) {
      setValidationError('Todos los participantes deben tener nombre, apellido y documento de identidad');
      return;
    }
    setValidationError(null);

    try {
      const user = await getMe();
      const participantesBackend = participants.map((p) => ({
        nombreParticipante: `${p.nombre} ${p.apellido}`.trim(),
        ciParticipante: p.ciParticipante,
        encargadoGrupoId: user.id,
      }));

      await dispatch(createReservation({ paqueteId, participantes: participantesBackend })).unwrap();

      await dispatch(fetchUserReservations(user.id));
      dispatch(fetchMiPosicion(user.id));
      dispatch(fetchLogros(user.id));
      dispatch(fetchRanking({ temporadaId: null }));
      dispatch(fetchRankingPaquetes('popularidad')); // invalidate packages ranking

      setTimeout(() => {
        onSuccess();
        dispatch(resetReservationForm());
        onClose();
      }, 1500);
    } catch {
      // error handled in slice
    }
  };

  const totalAmount = paquetePrecio * participants.length;

  return (
    <div className="reserve-modal-content">
      <div className="reserve-modal-header">
        <h2>Reservar: {paqueteTitulo}</h2>
        <button type="button" className="reserve-modal-close" onClick={onClose}>×</button>
      </div>

      {(error || validationError) && (
        <div className="reserve-error">{validationError || error}</div>
      )}
      {successMessage && <div className="reserve-success">{successMessage}</div>}

      <form onSubmit={handleSubmit} className="reserve-participants-step">
        <h3>Participantes ({participants.length})</h3>
        <p className="reserve-price-info">
          Precio referencial por persona: ${paquetePrecio.toFixed(2)} USD
        </p>
        <p className="reserve-price-info" style={{ color: '#6b7280', fontSize: '0.85rem' }}>
          Completa los datos y confirma. No se requiere pago en línea.
        </p>

        {participants.map((p, index) => (
          <div key={index} className="participant-form">
            <div className="participant-header">
              <h4>Participante {index + 1} {index === 0 && '(Encargado)'}</h4>
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => dispatch(removeParticipant(index))}
                  className="remove-participant-btn"
                >
                  Eliminar
                </button>
              )}
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={p.nombre}
                  onChange={(e) =>
                    dispatch(updateParticipant({ index, field: 'nombre', value: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label>Apellido *</label>
                <input
                  type="text"
                  value={p.apellido}
                  onChange={(e) =>
                    dispatch(updateParticipant({ index, field: 'apellido', value: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label>Documento de Identidad (Cédula) *</label>
                <input
                  type="text"
                  value={p.ciParticipante}
                  onChange={(e) =>
                    dispatch(updateParticipant({ index, field: 'ciParticipante', value: e.target.value }))
                  }
                  placeholder="Ej: 1234567 SC"
                  required
                />
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() => dispatch(addParticipant())}
          className="add-participant-btn"
        >
          + Agregar otro participante
        </button>

        <div className="reserve-total">
          <strong>Total referencial:</strong> ${totalAmount.toFixed(2)} USD
        </div>

        <div className="reserve-actions">
          <button type="button" onClick={onClose} className="cancel-btn" disabled={submitting}>
            Cancelar
          </button>
          <button type="submit" className="next-btn" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Confirmar reserva'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ReserveModal(props: ReserveModalProps) {
  if (!props.isOpen) return null;

  return (
    <div className="reserve-modal-overlay" onClick={props.onClose}>
      <div className="reserve-modal" onClick={(e) => e.stopPropagation()}>
        <ReserveForm {...props} />
      </div>
    </div>
  );
}
