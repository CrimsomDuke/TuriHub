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
  const res = await api.get<StandardResult<UserDTO>>('/api/auth/me');
  if (!res.data || !res.data.success || !res.data.data) {
    throw new Error(res.data?.errorMessage || 'Error al obtener usuario');
  }
  return res.data.data;
};