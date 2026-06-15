export interface RankingEntry {
  posicion: number;
  userId: number;
  username: string;
  firstName: string;
  lastName: string;
  puntos: number;
}

export interface Temporada {
  id: number;
  nombre: string;
  fechaInicio: string;
  fechaFin: string | null;
  activa: boolean;
}

export interface MiPosicion {
  posicion: number;
  puntosTotales: number;
  temporadaId: number;
  temporadaNombre: string;
}

export interface Logro {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  icono: string;
  puntos: number;
  desbloqueado: boolean;
  fechaDesbloqueo: string | null;
}

export interface HistorialEntry {
  puntos: number;
  descripcion: string;
  fecha: string;
}

export interface StandardResult<T> {
  success: boolean;
  errorMessage?: string;
  data?: T;
}

export type FiltroPaquete = 'popularidad' | 'reservas' | 'valorados' | 'tendencias';

export interface RankingPaquete {
  posicion: number;
  paqueteId: number;
  titulo: string;
  tipoTurismo: string;
  totalReservas: number;
  totalResenas: number;
  calificacionPromedio: number;
  puntuacionPopularidad: number;
}
