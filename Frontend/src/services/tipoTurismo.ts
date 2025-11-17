import api from "./api";

interface TipoTurismoResponse {
  content?: Array<{ nombre: string }>;
  success?: boolean;
  errorMessage?: string;
}

export const getTipoTurismos = async () => {
  try {
    const url = `/api/tipos-turismo/all`;
    console.log('[tipoTurismo.service] GET', url);
    const response = await api.get<TipoTurismoResponse>(url);
    console.log('[tipoTurismo.service] status', response.status, 'success:', response.data?.success, 'items:', Array.isArray(response.data?.content) ? response.data.content.length : 'n/a');
    
    if (response.data?.success === false) {
      console.warn('[tipoTurismo.service] Response not successful:', response.data.errorMessage);
      return [];
    }
    
    return response.data?.content || [];
  } catch (error) {
    console.error('[tipoTurismo.service] Error obteniendo tipos de turismo:', error);
    throw error;
  }
}