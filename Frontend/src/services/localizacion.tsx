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

export interface CreateLocalizacionResponse {
  success: boolean;
  errorMessage: string;
  data: {
    id: number;
    nombre: string;
    latitud: string;
    longitud: string;
    ciudadId: number;
    ciudad: {
      id: number;
      nombre: string;
      paisId: number;
      pais: {
        id: number;
        nombre: string;
      };
    };
  };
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
    const response = await api.get<LocalizacionesSearchResponse>(url);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createLozalizacion = async (nombre: string, latitud: string, longitud: string, ciudadId?: number | null) => {
  try {
    const url = `/api/localizaciones`;
    
    const response = await api.post<CreateLocalizacionResponse>(url, {
      nombre,
      latitud,
      longitud,
      ciudadId: ciudadId ?? null,
    });
    
    
    if (response.data?.success) {
      return response.data.data; // Retornar solo el objeto data
    } else {
      throw new Error(response.data?.errorMessage || 'Error desconocido al crear localización');
    }

  } catch (error) {
    throw error;
  }
}
