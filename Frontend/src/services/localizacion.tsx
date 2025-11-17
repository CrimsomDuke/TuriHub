import api from "./api";

export interface LocalizacionesSearchResponse {
  content?: Array<{
    id?: number;
    nombre?: string;
    latitud?: string;
    longitud?: string;
    ciudadId?: number | null;
    ciudad?: {
      id?: number;
      nombre?: string;
      paisId?: number;
      pais?: { id?: number; nombre?: string };
    };
  }>;
  pageNumber?: number;
  pageSize?: number;
  totalElements?: number;
  totalPages?: number;
  last?: boolean;
  errorMessage?: string;
  success?: boolean;
}

// Search localizaciones by name (plural endpoint per backend spec)
export const searchLocalizaciones = async (
  search: string,
  page: number = 0,
  pageSize: number = 10
): Promise<LocalizacionesSearchResponse> => {
  const pageParam = Number.isFinite(page) && page >= 0 ? page : 0;
  const pageSizeParam = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10;
  try {
    const url = `/api/localizaciones/search?search=${encodeURIComponent(search)}&page=${pageParam}&pageSize=${pageSizeParam}`;
    console.log('[localizacion.service] GET', url);
    const response = await api.get<LocalizacionesSearchResponse>(url);
    console.log('[localizacion.service] status', response.status, 'success:', response.data?.success, 'items:', Array.isArray(response.data?.content) ? response.data.content.length : 'n/a');
    return response.data;
  } catch (error) {
    console.error('[localizacion.service] Error buscando localizaciones:', error);
    throw error;
  }
};
