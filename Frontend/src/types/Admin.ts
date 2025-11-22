import type { Paquete } from './Paquete';

export interface SolicitudCancelacionPaqueteDTO {
  id: number;
  paqueteId: number;
  paquete: Paquete;
  guiaId: number;
  guia: {
    userId: number;
    user: {
      id: number;
      username: string;
      firstName: string;
      lastName: string;
    };
  };
  motivo: string;
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';
}

export interface SolicitudCancelacionPaqueteCreateDTO {
  paqueteId: number;
  guiaId: number;
  motivo: string;
}

export interface SolicitudesPagedResponse {
  content: SolicitudCancelacionPaqueteDTO[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  success: boolean;
  errorMessage?: string;
}
