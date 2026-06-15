import api from './api';
import { API_BASE_URL } from './url';
import type { PaqueteParticipantesDTO } from '../types/Payment';
import type { Paquete } from '../types/Paquete';

interface StandardResult<T> {
  success: boolean;
  errorMessage?: string;
  data?: T;
}

interface PagedResponse<T> {
  content: T[];
  success: boolean;
  errorMessage?: string;
}

export interface ParticipantFormData {
  nombre: string;
  apellido: string;
  ciParticipante: string;
}

export interface PaqueteParticipantesCreateDTO {
  nombreParticipante: string;
  ciParticipante: string;
  encargadoGrupoId: number;
}

export interface ReservaDirectaRequest {
  paqueteId: number;
  participantes: PaqueteParticipantesCreateDTO[];
}

export interface GroupedReservation {
  paqueteId: number;
  participantes: PaqueteParticipantesDTO[];
  fechaRegistro: string;
  totalParticipantes: number;
}

export const reservationService = {
  createReservation: async (data: ReservaDirectaRequest): Promise<PaqueteParticipantesDTO[]> => {
    const res = await api.post<StandardResult<PaqueteParticipantesDTO[]>>(
      '/api/paquete-participacion/reservar',
      data
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al registrar la reserva');
    }
    return res.data.data;
  },

  getUserReservations: async (userId: number): Promise<GroupedReservation[]> => {
    const token = localStorage.getItem('token');

    const paquetesRes = await fetch(`${API_BASE_URL}/api/paquetes/search?search=&page=0&pageSize=200`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (!paquetesRes.ok) {
      throw new Error('Error al obtener paquetes');
    }

    const paquetesData: PagedResponse<Paquete> = await paquetesRes.json();
    const paquetes = paquetesData.content || [];
    const groupedReservations: Map<number, GroupedReservation> = new Map();

    for (const paquete of paquetes) {
      try {
        const participantesRes = await fetch(
          `${API_BASE_URL}/api/paquetes/participantes?paqueteId=${paquete.id}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
        );

        if (!participantesRes.ok) continue;

        const participantesData: StandardResult<PaqueteParticipantesDTO[]> = await participantesRes.json();
        const participantes = participantesData.data || [];
        const userParticipantes = participantes.filter((p) => p.encargadoGrupoId === userId);

        if (userParticipantes.length > 0) {
          groupedReservations.set(paquete.id, {
            paqueteId: paquete.id,
            participantes: userParticipantes,
            fechaRegistro: userParticipantes[0].fechaRegistro,
            totalParticipantes: userParticipantes.length,
          });
        }
      } catch {
        continue;
      }
    }

    return Array.from(groupedReservations.values());
  },
};

/** @deprecated Usar reservationService.getUserReservations */
export async function getUserReservations(userId: number): Promise<GroupedReservation[]> {
  return reservationService.getUserReservations(userId);
}
