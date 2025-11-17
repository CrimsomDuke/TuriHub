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
    console.log('[user.service] Calling /api/auth/me...');
    const res = await api.get('/api/auth/me');
    console.log('[user.service] Response status:', res.status);
    console.log('[user.service] Response data:', res.data);
    
    const data = res.data as unknown;
    
    // Handle both wrapped and plain responses
    if (data && typeof data === 'object' && 'success' in (data as Record<string, unknown>)) {
      const dr = data as StandardResult<UserDTO>;
      console.log('[user.service] Wrapped response - success:', dr.success, 'hasData:', !!dr.data);
      if (!dr.success || !dr.data) {
        console.error('[user.service] Wrapped response failed:', dr.errorMessage);
        throw new Error(dr.errorMessage || 'Error al obtener usuario (wrapped)');
      }
      console.log('[user.service] /api/auth/me (wrapped) =>', { id: dr.data.id, username: dr.data.username });
      return dr.data;
    }
    
    const user = data as UserDTO;
    console.log('[user.service] Plain response - user:', user);
    if (!user || typeof user.id !== 'number') {
      console.error('[user.service] Invalid plain response structure');
      throw new Error('Respuesta de /api/auth/me inválida');
    }
    console.log('[user.service] /api/auth/me (plain) =>', { id: user.id, username: user.username });
    return user;
  } catch (error) {
    console.error('[user.service] Error in getMe:', error);
    if (error instanceof Error) {
      console.error('[user.service] Error message:', error.message);
      console.error('[user.service] Error stack:', error.stack);
    }
    throw error;
  }
};