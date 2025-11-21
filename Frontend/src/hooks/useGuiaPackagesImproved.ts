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
  statusCounts: Record<string, number>;
  guiaId: number | null;
  handleStatusChange: (status: string) => void;
  handlePageChange: (page: number) => void;
  refresh: () => void;
}

export function useGuiaPackages(): UseGuiaPackagesReturn {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [allPackages, setAllPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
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

  // Calcular contadores de estado
  const calculateStatusCounts = useCallback((packages: Paquete[]) => {
    const counts = packages.reduce((acc, pkg) => {
      const status = pkg.estadoPaquete || 'UNKNOWN';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    setStatusCounts(counts);
    console.log('[useGuiaPackages] Status counts:', counts);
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
      
      // Siempre obtener todos los paquetes primero para calcular contadores
      const allData = await getPaquetesByGuiaId(guiaIdParam, 0, 1000, undefined);
      
      if (allData?.success !== false && Array.isArray(allData?.content)) {
        const allPkgs = allData.content as Paquete[];
        
        // Obtener imágenes para todos los paquetes
        const token = localStorage.getItem("token");
        const allWithImages = await Promise.all(
          allPkgs.map(async (p) => {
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
        
        setAllPackages(allWithImages);
        calculateStatusCounts(allWithImages);
        
        // Filtrar por estado
        let filteredPackages = allWithImages;
        if (status !== "TODOS") {
          filteredPackages = allWithImages.filter(pkg => pkg.estadoPaquete === status);
        }
        
        // Aplicar paginación del lado cliente
        const startIndex = page * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedPackages = filteredPackages.slice(startIndex, endIndex);
        
        setPackages(paginatedPackages);
        setTotalElements(filteredPackages.length);
        setTotalPages(Math.ceil(filteredPackages.length / pageSize));
        
        console.log(`[useGuiaPackages] Filtered ${allWithImages.length} -> ${filteredPackages.length} -> ${paginatedPackages.length} packages`);
        console.log(`[useGuiaPackages] Status: ${status}, Page: ${page + 1}/${Math.ceil(filteredPackages.length / pageSize)}`);
      } else {
        setPackages([]);
        setAllPackages([]);
        setTotalPages(0);
        setTotalElements(0);
        setStatusCounts({});
      }
      
    } catch (e: unknown) {
      if (e instanceof Error && e.name === "AbortError") {
        return;
      }
      console.error("[useGuiaPackages] Error fetching paquetes del guía", e);
      setError("Error al cargar los paquetes");
      setPackages([]);
      setAllPackages([]);
      setTotalPages(0);
      setTotalElements(0);
      setStatusCounts({});
    } finally {
      setLoading(false);
      fetchAbort.current = null;
    }
  }, [pageSize, calculateStatusCounts]);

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
    statusCounts,
    guiaId,
    handleStatusChange,
    handlePageChange,
    refresh
  };
}