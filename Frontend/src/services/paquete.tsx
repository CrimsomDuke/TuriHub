import api from "./api";

export const getPaquetesByGuiaId = async (
  guiaId: number,
  page: number = 0,
  pageSize: number = 10,
  status?: string
) => {
  const pageParam = Number.isFinite(page) && page >= 0 ? page : 0;
  const pageSizeParam =
    Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10; // Valor por defecto si no se proporciona pageSize

  let url = `/api/paquetes/guia/${guiaId}?guiaId=${guiaId}&pageSize=${pageSizeParam}&page=${pageParam}`;

  // Agregar filtro por estado si se proporciona
  if (status && status !== "TODOS") {
    // Probar diferentes nombres de parámetro
    url += `&estado=${encodeURIComponent(status)}`;
  }

  const response = await api.get(url);

  // Mostrar distribución de estados en los resultados
  if (response.data?.content && Array.isArray(response.data.content)) {
    const statusDistribution = response.data.content.reduce(
      (acc: Record<string, number>, item: { estadoPaquete?: string }) => {
        const estado = item.estadoPaquete || "UNKNOWN";
        acc[estado] = (acc[estado] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    // Exponer la distribución en la respuesta para evitar la variable no usada
    response.data.statusDistribution = statusDistribution;

    // Si el backend no está filtrando, aplicar filtro del lado cliente
    if (status && status !== "TODOS") {
      const filteredContent = response.data.content.filter(
        (item: { estadoPaquete?: string }) => {
          return item.estadoPaquete === status;
        }
      );

      // Actualizar la respuesta con contenido filtrado
      response.data.content = filteredContent;
      response.data.totalElements = filteredContent.length;
      response.data.totalPages = Math.ceil(
        filteredContent.length / pageSizeParam
      );
      response.data.last = true; // Como filtramos del lado cliente, es la última página
    }
  }
  return response.data;
};


export const createPaquete = async (paqueteData: FormData) => {
  const url = `/api/paquetes`;
  const response = await api.post(url, paqueteData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// export const cancelePaqueteById = async (paqueteId: number) => {
//   const url = `/api/paquetes/${paqueteId}/cancel`;
//   const response = await api.put(url);
//   return response.data;
// };

export const solicitarCancelacionPaqueteById = async (paqueteId: number, guiaId: number, motivo: string) => {
    const url = `/api/solicitudes-cancelacion-paquete`;
    const requestBody = {
        paqueteId,
        guiaId,
        motivo
    };
    const response = await api.post(url, requestBody);
    return response.data;
}

// Función temporal para probar diferentes estados
export const updatePaqueteStatus = async (
  paqueteId: number,
  newStatus: string
) => {
  const url = `/api/paquetes/${paqueteId}/status`;
  const response = await api.put(url, { estadoPaquete: newStatus });
  return response.data;
};

export const deleteFotosByIds = async (fotoIds: number[]) => {
  const url = `/api/paquetes/fotos/delete-list`;
  const response = await api.delete(url, {
    data: fotoIds
  });
  return response.data;
};

export const addFotosToPackage = async (paqueteId: number, imagenes: File[]) => {
  const url = `/api/paquetes/fotos/add-list`;
  
  // Create FormData to send multipart/form-data
  const formData = new FormData();
  formData.append('paqueteId', paqueteId.toString());
  
  // Add each image file to the FormData
  imagenes.forEach((imagen) => {
    formData.append('imagenes', imagen);
  });
  
  const response = await api.put(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const addSingleFotoToPackage = async (paqueteId: number, imagen: File) => {
  return await addFotosToPackage(paqueteId, [imagen]);
};

// Get package by ID for editing
export const getPaqueteById = async (paqueteId: number) => {
  const url = `/api/paquetes/${paqueteId}`;
  const response = await api.get(url);
  return response.data;
};

