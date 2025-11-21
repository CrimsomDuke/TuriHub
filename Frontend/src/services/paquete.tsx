import api from './api';

export const getPaquetesByGuiaId = async (
    guiaId: number,
    page: number = 0,
    pageSize: number = 10,
    status?: string
) => {
    const pageParam = Number.isFinite(page) && page >= 0 ? page : 0;
    const pageSizeParam = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10; // Valor por defecto si no se proporciona pageSize

    try {
        let url = `/api/paquetes/guia/${guiaId}?guiaId=${guiaId}&pageSize=${pageSizeParam}&page=${pageParam}`;
        
        // Agregar filtro por estado si se proporciona
        if (status && status !== 'TODOS') {
            // Probar diferentes nombres de parámetro
            url += `&estado=${encodeURIComponent(status)}`;
            console.log(`[paquete.service] Adding filter parameter: estado=${status}`);
        }

        const response = await api.get(url);

        // Mostrar distribución de estados en los resultados
        if (response.data?.content && Array.isArray(response.data.content)) {
            const statusDistribution = response.data.content.reduce((acc: Record<string, number>, item: { estadoPaquete?: string }) => {
                const estado = item.estadoPaquete || 'UNKNOWN';
                acc[estado] = (acc[estado] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);
            console.log('[paquete.service] Status distribution:', statusDistribution);
            
            // Si el backend no está filtrando, aplicar filtro del lado cliente
            if (status && status !== 'TODOS') {
                const filteredContent = response.data.content.filter((item: { estadoPaquete?: string }) => {
                    return item.estadoPaquete === status;
                });
                
                console.log(`[paquete.service] CLIENT-SIDE FILTER: ${response.data.content.length} -> ${filteredContent.length} items for status: ${status}`);
                
                // Actualizar la respuesta con contenido filtrado
                response.data.content = filteredContent;
                response.data.totalElements = filteredContent.length;
                response.data.totalPages = Math.ceil(filteredContent.length / pageSizeParam);
                response.data.last = true; // Como filtramos del lado cliente, es la última página
            }
        }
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

// Función temporal para probar diferentes estados
export const updatePaqueteStatus = async (paqueteId: number, newStatus: string) => {
    try {
        const url = `/api/paquetes/${paqueteId}/status`;
        console.log('[paquete.service] PUT', url, 'new status:', newStatus);
        const response = await api.put(url, { estadoPaquete: newStatus });
        console.log('[paquete.service] status updated', response.status);
        return response.data;
    } catch (error) {
        console.error('Error actualizando estado de paquete:', error);
        throw error;
    }
}