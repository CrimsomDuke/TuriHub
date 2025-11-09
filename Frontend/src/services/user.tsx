import api from './api'

export const getMe = async () => {
    try{
        const response = await api.get('/api/auth/me');
        return response.data;
    } catch (error) {
        console.error('Error obteniendo usuario actual:', error);
        throw error;
    }
}