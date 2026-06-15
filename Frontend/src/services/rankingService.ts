import api from './api';
import type {
  FiltroPaquete,
  HistorialEntry,
  Logro,
  MiPosicion,
  RankingEntry,
  RankingPaquete,
  StandardResult,
  Temporada,
} from '../types/Ranking';

export const rankingService = {
  getRankingTemporadaActual: async (limit = 50): Promise<RankingEntry[]> => {
    const res = await api.get<StandardResult<RankingEntry[]>>(
      `/api/ranking/temporada-actual?limit=${limit}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al cargar ranking');
    }
    return res.data.data;
  },

  getRankingPorTemporada: async (temporadaId: number, limit = 50): Promise<RankingEntry[]> => {
    const res = await api.get<StandardResult<RankingEntry[]>>(
      `/api/ranking/temporada/${temporadaId}?limit=${limit}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al cargar ranking');
    }
    return res.data.data;
  },

  getTemporadas: async (): Promise<Temporada[]> => {
    const res = await api.get<StandardResult<Temporada[]>>('/api/ranking/temporadas');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al cargar temporadas');
    }
    return res.data.data;
  },

  getMiPosicion: async (userId: number): Promise<MiPosicion> => {
    const res = await api.get<StandardResult<MiPosicion>>(`/api/ranking/mi-posicion?userId=${userId}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Sin puntos en esta temporada');
    }
    return res.data.data;
  },

  getLogrosUsuario: async (userId: number): Promise<Logro[]> => {
    const res = await api.get<StandardResult<Logro[]>>(`/api/ranking/logros/${userId}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al cargar logros');
    }
    return res.data.data;
  },

  getHistorialPuntos: async (userId: number): Promise<HistorialEntry[]> => {
    const res = await api.get<StandardResult<HistorialEntry[]>>(`/api/ranking/historial/${userId}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al cargar historial');
    }
    return res.data.data;
  },

  getRankingPaquetes: async (filtro: FiltroPaquete = 'popularidad', limit = 20): Promise<RankingPaquete[]> => {
    const res = await api.get<StandardResult<RankingPaquete[]>>(
      `/api/ranking/paquetes?filtro=${filtro}&limit=${limit}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al cargar ranking de paquetes');
    }
    return res.data.data;
  },

  reiniciarTemporada: async (code: string, nombre?: string): Promise<Temporada> => {
    const params = new URLSearchParams({ code });
    if (nombre) params.append('nombre', nombre);
    const res = await api.post<StandardResult<Temporada>>(
      `/api/admin/temporadas/reiniciar?${params.toString()}`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.errorMessage || 'Error al reiniciar temporada');
    }
    return res.data.data;
  },
};
