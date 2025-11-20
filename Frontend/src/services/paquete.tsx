import api from './api';

export const getPaquetesByGuiaId = async (
    guiaId: number,
    page: number = 0,
    pageSize: number = 10
) => {
    const pageParam = Number.isFinite(page) && page >= 0 ? page : 0;
    const pageSizeParam = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10; // Valor por defecto si no se proporciona pageSize

    try {
        const url = `/api/paquetes/guia/${guiaId}?guiaId=${guiaId}&pageSize=${pageSizeParam}&page=${pageParam}`;
        console.log('[paquete.service] GET', url);
        const response = await api.get(url);
        console.log('[paquete.service] status', response.status, 'items:', Array.isArray(response.data?.content) ? response.data.content.length : 'n/a');
        return response.data;
    } catch (error) {
        console.error('Error obteniendo paquetes por ID de guía:', error);
        throw error;
    }
}

export const createPaquete = async (paqueteData: FormData) => {
    try {
        const url = `/api/paquetes`;
        console.log('[paquete.service] POST', url);
        const response = await api.post(url, paqueteData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        console.log('[paquete.service] status', response.status);
        return response.data;
    } catch (error) {
        console.error('Error creando paquete:', error);
        throw error;
    }
};

export const cancelePaqueteById = async (paqueteId: number) => {
    try {
        const url = `/api/paquetes/${paqueteId}/cancel`;
        console.log('[paquete.service] POST', url);
        const response = await api.put(url);
        console.log('[paquete.service] status', response.status);
        return response.data;
    } catch (error) {
        console.error('Error cancelando paquete por ID:', error);
        throw error;
    }
}