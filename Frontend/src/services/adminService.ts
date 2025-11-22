import api from './api';
import type { SolicitudesPagedResponse, SolicitudCancelacionPaqueteDTO } from '../types/Admin';
import type { Paquete } from '../types/Paquete';

interface StandardResult<T> {
  success: boolean;
  errorMessage?: string;
  data?: T;
}

export const solicitudService = {
  // Obtener todas las solicitudes de cancelación (paginadas)
  getAllSolicitudes: async (page: number = 0, pageSize: number = 10): Promise<SolicitudesPagedResponse> => {
    try {
      const res = await api.get<SolicitudesPagedResponse>(
        `/api/solicitudes-cancelacion-paquete/all?page=${page}&pageSize=${pageSize}`
      );
      return res.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.errorMessage || 'Error al obtener solicitudes');
    }
  },

  // Obtener una solicitud por ID
  getSolicitudById: async (id: number): Promise<SolicitudCancelacionPaqueteDTO> => {
    try {
      const res = await api.get<StandardResult<SolicitudCancelacionPaqueteDTO>>(
        `/api/solicitudes-cancelacion-paquete/${id}`
      );
      if (!res.data.success || !res.data.data) {
        throw new Error(res.data.errorMessage || 'Error al obtener solicitud');
      }
      return res.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.errorMessage || 'Error al obtener solicitud');
    }
  },

  // Aceptar una solicitud de cancelación
  acceptSolicitud: async (id: number): Promise<Paquete | undefined> => {
    try {
      const res = await api.post<StandardResult<Paquete>>(
        `/api/solicitudes-cancelacion-paquete/${id}/accept`
      )
      return res.data.data;
    
    } catch (error: any) {
      throw new Error(error.response?.data?.errorMessage || 'Error al aceptar solicitud');
    }
  },

  // Rechazar una solicitud de cancelación
  rejectSolicitud: async (id: number): Promise<SolicitudCancelacionPaqueteDTO> => {
    try {
      const res = await api.post<StandardResult<SolicitudCancelacionPaqueteDTO>>(
        `/api/solicitudes-cancelacion-paquete/${id}/reject`
      );
      if (!res.data.success || !res.data.data) {
        throw new Error(res.data.errorMessage || 'Error al rechazar solicitud');
      }
      return res.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.errorMessage || 'Error al rechazar solicitud');
    }
  }
};
