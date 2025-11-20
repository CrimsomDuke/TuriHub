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
    console.log('[tipoTurismo.service] Making request to:', url);
    
    const response = await api.get<TipoTurismoResponse>(url);
    console.log('[tipoTurismo.service] Response status:', response.status);
    console.log('[tipoTurismo.service] Response data:', response.data);
    
    // Verificar si la respuesta tiene el formato esperado
    if (response.data && response.data.success) {
      const content = response.data.content;
      console.log('[tipoTurismo.service] Success! Returning content:', content.length, 'items:', content);
      return content;
    }
    
    // Si success es false, mostrar error
    if (response.data && response.data.success === false) {
      console.warn('[tipoTurismo.service] API returned error:', response.data.errorMessage);
      return [];
    }
    
    // Si no hay data, retornar array vacío
    console.warn('[tipoTurismo.service] No valid data in response');
    return [];
    
  } catch (error) {
    console.error('[tipoTurismo.service] Network/API error:', error);
    // En lugar de hacer throw, retornamos array vacío para evitar romper el formulario
    return [];
  }
}