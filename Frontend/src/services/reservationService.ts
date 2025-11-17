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

export interface GroupedReservation {
  paqueteId: number;
  participantes: PaqueteParticipantesDTO[];
  fechaRegistro: string; // Fecha de la primera reserva
  totalParticipantes: number;
}

/**
 * Obtiene las reservas agrupadas por paquete para un usuario específico
 * Retorna un paquete por grupo de reservas
 */
export async function getUserReservations(userId: number): Promise<GroupedReservation[]> {
  const token = localStorage.getItem('token');
  
  try {
    // Paso 1: Obtener todos los paquetes
    const paquetesRes = await fetch(`${API_BASE_URL}/api/paquetes/search?search=&page=0&pageSize=200`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (!paquetesRes.ok) {
      throw new Error('Error al obtener paquetes');
    }

    const paquetesData: PagedResponse<Paquete> = await paquetesRes.json();
    const paquetes = paquetesData.content || [];

    // Paso 2: Para cada paquete, obtener sus participantes y filtrar por userId
    const groupedReservations: Map<number, GroupedReservation> = new Map();

    for (const paquete of paquetes) {
      try {
        const participantesRes = await fetch(`${API_BASE_URL}/api/paquetes/participantes?paqueteId=${paquete.id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (!participantesRes.ok) continue;

        const participantesData: StandardResult<PaqueteParticipantesDTO[]> = await participantesRes.json();
        const participantes = participantesData.data || [];

        // Filtrar participantes del usuario actual
        const userParticipantes = participantes.filter(p => p.encargadoGrupoId === userId);

        if (userParticipantes.length > 0) {
          groupedReservations.set(paquete.id, {
            paqueteId: paquete.id,
            participantes: userParticipantes,
            fechaRegistro: userParticipantes[0].fechaRegistro,
            totalParticipantes: userParticipantes.length
          });
        }
      } catch (err) {
        console.error(`Error obteniendo participantes del paquete ${paquete.id}:`, err);
        continue;
      }
    }

    return Array.from(groupedReservations.values());
  } catch (error: any) {
    console.error('Error fetching user reservations:', error);
    throw new Error(error.message || 'No se pudieron cargar las reservas');
  }
}
