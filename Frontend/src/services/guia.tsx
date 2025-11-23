import api from "./api";

export const createGuia = async (guia: FormData) => {
    try {
        const response = await api.post('/api/guias', guia, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error creando guía:', error);
        throw error;
    }
}

export const getGuiaByUserId = async (userId: string) => {
    try {
        const response = await api.get(`/api/guias/:userId?userId=${userId}`);
        return response.data;
    } catch (error) {
        console.error('Error obteniendo guía por ID de usuario:', error);
        throw error;
    }
}
