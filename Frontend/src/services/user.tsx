import api from './api';

interface StandardResult<T> {
  success: boolean;
  errorMessage?: string;
  data?: T;
}

interface UserDTO {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  username: string;
  phoneNumber: string;
}

export const getMe = async (): Promise<UserDTO> => {
  try {
    const res = await api.get<StandardResult<UserDTO>>('/api/auth/me');
    console.log('Respuesta de /auth/me:', res.data);
    
    if (!res.data || !res.data.success || !res.data.data) {
      throw new Error(res.data?.errorMessage || 'Error al obtener usuario');
    }
    return res.data.data;
  } catch (error: any) {
    console.error('Error completo en getMe:', error);
    console.error('Response data:', error.response?.data);
    console.error('Response status:', error.response?.status);
    
    // Si el token expiró, limpiar localStorage
    if (error.response?.status === 400 || error.response?.status === 401) {
      const errorMsg = error.response?.data?.errorMessage || error.message || '';
      if (errorMsg.includes('JWT expired') || errorMsg.includes('token')) {
        localStorage.removeItem('token');
        throw new Error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
      }
    }
    
    throw new Error(error.response?.data?.errorMessage || error.message || 'Error al obtener usuario');
  }
};