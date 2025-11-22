import api from "./api";

interface TipoTurismoResponse {
  content: Array<{ nombre: string }>;
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  errorMessage: string;
  success: boolean;
}

export const getTipoTurismos = async () => {
  try {
    const url = `/api/tipos-turismo/all`;
    
    const response = await api.get<TipoTurismoResponse>(url);

    
    // Verificar si la respuesta tiene el formato esperado
    if (response.data && response.data.success) {
      const content = response.data.content;
      return content;
    }
    
    // Si success es false, mostrar error
    if (response.data && response.data.success === false) {
      return [];
    }
    
    return [];
    
  } catch (error) {
    return [];
  }
}