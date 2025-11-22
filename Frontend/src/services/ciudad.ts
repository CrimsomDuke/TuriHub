import api from "./api";

export const getCiudades = async (
    search: string = " ",
    page: number = 0,
    pageSize: number = 10
) => {
    const pageParam = Number.isFinite(page) && page >= 0 ? page : 0;
    const pageSizeParam = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10;

    try{
        const url = `/api/ciudades/search?search=${encodeURIComponent(search)}&page=${pageParam}&pageSize=${pageSizeParam}`;
        const response = await api.get(url);
        return response.data;
    } catch (error) {
        console.error("Error fetching ciudades:", error);
        throw error;
    }
}