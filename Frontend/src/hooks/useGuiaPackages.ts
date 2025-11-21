import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import type { Paquete } from "../types/Paquete";
import { getMe } from "../services/user";
import { getGuiaByUserId } from "../services/guia";
import { getPaquetesByGuiaId } from "../services/paquete";
import { MEDIA_SERVER_URL } from "../services/url";

interface UseGuiaPackagesReturn {
  packages: Paquete[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  selectedStatus: string;
  guiaId: number | null;
  handleStatusChange: (status: string) => void;
  handlePageChange: (page: number) => void;
  refresh: () => void;
}

export function useGuiaPackages(): UseGuiaPackagesReturn {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [guiaId, setGuiaId] = useState<number | null>(null);
  
  // Obtener estado inicial desde URL params
  const selectedStatus = searchParams.get("status") || "TODOS";
  const pageFromUrl = parseInt(searchParams.get("page") || "0", 10);
  
  const pageSize = 12;
  const fetchAbort = useRef<AbortController | null>(null);

  // Sincronizar página actual con URL
  useEffect(() => {
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
  }, [pageFromUrl, currentPage]);

  // Verificar si el usuario es guía y obtener su ID
  const checkGuiaAndGetId = useCallback(async () => {
    try {
      const userData = await getMe();
      const userId = userData.id.toString();
      console.log("[useGuiaPackages] Usuario actual ID:", userId);
      
      const guiaData = await getGuiaByUserId(userId);

      if (guiaData && guiaData.success === true && !guiaData.errorMessage && guiaData.data) {
        console.log("[useGuiaPackages] Guía verificado correctamente:", guiaData);
        const resolvedGuiaId = (guiaData.data.userId ?? guiaData.data.id);
        const numericGuiaId = typeof resolvedGuiaId === 'string' ? Number(resolvedGuiaId) : resolvedGuiaId;
        console.log('[useGuiaPackages] guiaId resuelto:', numericGuiaId);
        return numericGuiaId as number;
      } else {
        throw new Error("Usuario no registrado como guía");
      }
    } catch (error) {
      console.error("[useGuiaPackages] Error verificando guía:", error);
      throw error;
    }
  }, []);

  // Obtener los paquetes del guía
  const fetchGuiaPackages = useCallback(async (
    guiaIdParam: number, 
    page: number = 0, 
    status: string = "TODOS"
  ) => {
    if (fetchAbort.current) {
      fetchAbort.current.abort();
    }
    
    const controller = new AbortController();
    fetchAbort.current = controller;
    setLoading(true);
    setError(null);
    
    try {
      console.log('[useGuiaPackages] fetching paquetes', { guiaId: guiaIdParam, page, pageSize, status });
      
      const data = await getPaquetesByGuiaId(
        guiaIdParam, 
        page, 
        pageSize, 
        status === "TODOS" ? undefined : status
      );
      
      console.log('[useGuiaPackages] api response success:', data?.success, 'content len:', Array.isArray(data?.content) ? data.content.length : 'n/a');
      console.log('[useGuiaPackages] Filter applied:', status, 'Expected only:', status === "TODOS" ? "ALL" : status);
      
      if (data?.success === false) {
        setPackages([]);
        setTotalPages(0);
        setTotalElements(0);
        return;
      }

      const content = (data?.content ?? []) as Paquete[];
      if (!Array.isArray(content)) {
        console.warn('[useGuiaPackages] content no es un array, valor recibido:', data?.content);
        setPackages([]);
        setTotalPages(0);
        setTotalElements(0);
        return;
      }

      // Actualizar información de paginación
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
      
      console.log('[useGuiaPackages] content sample (ids/títulos):', content.map(p => ({ id: p.id, titulo: p.titulo })));
      
      const token = localStorage.getItem("token");

      // Obtener imágenes para cada paquete
      const withImages = await Promise.all(
        content.map(async (p) => {
          const id = p.id;
          if (!id) return { ...p, imageUrl: null };
          
          try {
            const fotosRes = await fetch(`/api/paquetes/${id}/fotos`, {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
              signal: controller.signal,
            });
            
            if (!fotosRes.ok) return { ...p, imageUrl: null };
            
            const fotosJson = await fotosRes.json();
            const first = fotosJson?.content?.[0];
            const imagePath = first?.imagePath ?? null;
            const imageUrl = imagePath ? `${MEDIA_SERVER_URL}${imagePath}` : null;
            
            return { ...p, imageUrl };
          } catch (err: unknown) {
            if (err instanceof Error && err.name === "AbortError") throw err;
            console.error("Error fotos paquete", id, err);
            return { ...p, imageUrl: null };
          }
        })
      );

      console.log('[useGuiaPackages] paquetes listos para pintar:', withImages.length);
      setPackages(withImages);
      
    } catch (e: unknown) {
      if (e instanceof Error && e.name === "AbortError") {
        return;
      }
      console.error("[useGuiaPackages] Error fetching paquetes del guía", e);
      setError("Error al cargar los paquetes");
      setPackages([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
      fetchAbort.current = null;
    }
  }, [pageSize]);

  // Manejar cambio de estado
  const handleStatusChange = useCallback((status: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("status", status);
    newParams.set("page", "0"); // Resetear a primera página
    setSearchParams(newParams);
    setCurrentPage(0);
  }, [searchParams, setSearchParams]);

  // Manejar cambio de página
  const handlePageChange = useCallback((page: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);
    setCurrentPage(page);
  }, [searchParams, setSearchParams]);

  // Función de refresh
  const refresh = useCallback(() => {
    if (guiaId) {
      fetchGuiaPackages(guiaId, currentPage, selectedStatus);
    }
  }, [guiaId, currentPage, selectedStatus, fetchGuiaPackages]);

  // Inicializar al cargar el componente
  useEffect(() => {
    const initGuiaPackages = async () => {
      try {
        const resolvedGuiaId = await checkGuiaAndGetId();
        setGuiaId(resolvedGuiaId);
        
        if (resolvedGuiaId) {
          await fetchGuiaPackages(resolvedGuiaId, currentPage, selectedStatus);
        }
      } catch (error) {
        console.error("[useGuiaPackages] Error en inicialización:", error);
        setError("Error al verificar el estado del guía");
      }
    };

    initGuiaPackages();
  }, [checkGuiaAndGetId, fetchGuiaPackages, currentPage, selectedStatus]);

  // Recargar cuando cambie el estado o página
  useEffect(() => {
    if (guiaId) {
      fetchGuiaPackages(guiaId, currentPage, selectedStatus);
    }
  }, [guiaId, currentPage, selectedStatus, fetchGuiaPackages]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (fetchAbort.current) {
        fetchAbort.current.abort();
      }
    };
  }, []);

  return {
    packages,
    loading,
    error,
    currentPage,
    totalPages,
    totalElements,
    selectedStatus,
    guiaId,
    handleStatusChange,
    handlePageChange,
    refresh
  };
}