import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PackageCard from "../components/PackageCard";
import MyReservations from "../components/MyReservations";
import Pagination from "../components/Pagination";
import { API_BASE_URL, MEDIA_SERVER_URL } from "../services/url";
import "../styles/home_styles.css";
import "../styles/package-card.css";
import "../components/Chatbot";
import type { Paquete } from "../types/Paquete";
import Chatbot from "../components/Chatbot";
import Header from "../components/Header";



export default function Home() {
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(8);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [showOnlineAlert, setShowOnlineAlert] = useState(true);
  
  // Ref para manejo de cancelación de fetch
  const fetchAbort = useRef<AbortController | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showMyReservations, setShowMyReservations] = useState(false);
  const [_advLoading, setAdvLoading] = useState(false);
  const [filters, setFilters] = useState({
    titulo: "",
    descripcion: "",
    referencia: "",
    precioMinimo: "",
    precioMaximo: "",
    limitePersonasMinimo: "",
    limitePersonasMaximo: "",
    localizacionId: "",
  });
  const [localizaciones, setLocalizaciones] = useState<
    Array<import("../types/Paquete").LocalizacionDTO>
  >([]);

  // Verificar estado del backend al cargar
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(API_BASE_URL + "/api/auth/users", {
          method: 'GET',
          signal: AbortSignal.timeout(5000)
        });
        setBackendStatus(response.ok ? 'online' : 'offline');
      } catch (err) {
        setBackendStatus('offline');
      }
    };
    checkBackend();
  }, []);

  // Ocultar mensaje online después de 10 segundos
  useEffect(() => {
    if (backendStatus === 'online' && showOnlineAlert) {
      const timeout = setTimeout(() => {
        setShowOnlineAlert(false);
      }, 10000); // 10 segundos
      
      return () => clearTimeout(timeout);
    }
  }, [backendStatus, showOnlineAlert]);

  async function fetchPackages(q = "", page = 0) {
    if (fetchAbort.current) {
      fetchAbort.current.abort();
    }
    const controller = new AbortController();
    fetchAbort.current = controller;
    setLoading(true);
    setBackendError(null);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${API_BASE_URL}/api/paquetes/search?search=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          signal: controller.signal,
        }
      );

      if (!res.ok) {
        setPackages([]);
        setBackendError(`Error del servidor: ${res.status} ${res.statusText}`);
        console.error("Error fetching packages:", res.statusText);
        return;
      }

      const data = await res.json();
      if (data?.success === false) {
        setPackages([]);
        setTotalPages(0);
        setBackendError(data?.errorMessage || "Error al buscar paquetes. Por favor, intenta nuevamente.");
        return;
      }

      const content = (data?.content ?? []) as Paquete[];
      setTotalPages(data?.totalPages ?? 0);
      setCurrentPage(page);
      console.log('Pagination data:', { page, totalPages: data?.totalPages, contentLength: content.length, pageSize });

      const withImages = await Promise.all(
        content.map(async (p) => {
          const id = p.id;
          if (!id) return { ...p, imageUrl: null };
          try {
            const fotosRes = await fetch(`${API_BASE_URL}/api/paquetes/${id}/fotos`, {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
              signal: controller.signal,
            });
            if (!fotosRes.ok) return { ...p, imageUrl: null };
            const fotosJson = await fotosRes.json();
            const first = fotosJson?.content?.[0];
            const imagePath = first?.imagePath ?? null;
            
            // Normalizar ruta y construir URL comple
            const imageUrl = imagePath ? `${MEDIA_SERVER_URL}${imagePath}` : null;
            
            return { ...p, imageUrl };
          } catch (err: any) {
            if (err?.name === "AbortError") throw err; 
            return { ...p, imageUrl: null };
          }
        })
      );

      setPackages(withImages);
      setBackendError(null);
    } catch (e: any) {
      if (e?.name === "AbortError") {
        // petición cancelada, no hay que mostrar error
        return;
      }
      setPackages([]);
      // Marcar backend como offline si hay error de conexión
      setBackendStatus('offline');
    } finally {
      setLoading(false);
      fetchAbort.current = null;
    }
  }

    useEffect(() => { fetchPackages("", 0); }, []);

  // Cargar localizaciones desde el backend para el combobox
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(API_BASE_URL + "/api/localizaciones/search?search=&page=0&pageSize=100", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.content) && mounted) {
          setLocalizaciones(json.content);
        }
      } catch (e) {
        console.error("Error fetching localizaciones:", e);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  function buildAdvancedParams() {
    const params = new URLSearchParams();
    if (filters.titulo) params.append("titulo", filters.titulo);
    if (filters.descripcion) params.append("descripcion", filters.descripcion);
    if (filters.referencia) params.append("referencia", filters.referencia);
    if (filters.precioMinimo)
      params.append("precioMinimo", filters.precioMinimo);
    if (filters.precioMaximo)
      params.append("precioMaximo", filters.precioMaximo);
    if (filters.limitePersonasMinimo)
      params.append("limitePersonasMinimo", filters.limitePersonasMinimo);
    if (filters.limitePersonasMaximo)
      params.append("limitePersonasMaximo", filters.limitePersonasMaximo);
    if (filters.localizacionId)
      params.append("localizacionId", filters.localizacionId);
    params.append("page", "0");
    params.append("pageSize", pageSize.toString());
    params.append("estado", "ACTIVO");
    return params.toString();
  }

  async function fetchAdvanced() {
    if (fetchAbort.current) fetchAbort.current.abort();
    const controller = new AbortController();
    fetchAbort.current = controller;
    setAdvLoading(true);
    setLoading(true);
    setBackendError(null);
    try {
      const token = localStorage.getItem("token");
      const qs = buildAdvancedParams();
      const res = await fetch(`${API_BASE_URL}/api/paquetes/advanced-search?${qs}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        signal: controller.signal,
      });
      if (!res.ok) {
        setPackages([]);
        setBackendError(`Error del servidor: ${res.status} ${res.statusText}`);
        return;
      }
      const data = await res.json();
      if (data?.success === false) {
        setPackages([]);
        setBackendError(data?.errorMessage || "Error al buscar paquetes. Por favor, intenta nuevamente.");
        return;
      }
      const content = (data?.content ?? []) as Paquete[];

      const withImages = await Promise.all(
        content.map(async (p) => {
          const id = p.id;
          if (!id) return { ...p, imageUrl: null };
          try {
            const fotosRes = await fetch(`${API_BASE_URL}/api/paquetes/${id}/fotos`, {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
              signal: controller.signal,
            });
            if (!fotosRes.ok) return { ...p, imageUrl: null };
            const fotosJson = await fotosRes.json();
            const first = fotosJson?.content?.[0];
            const imagePath = first?.imagePath ?? null;
            
            // Construir URL completa usando MEDIA_SERVER_URL
            const imageUrl = imagePath ? `${MEDIA_SERVER_URL}${imagePath}` : null;
            
            return { ...p, imageUrl };
          } catch (err: any) {
            if (err?.name === "AbortError") throw err;
            return { ...p, imageUrl: null };
          }
        })
      );

      setPackages(withImages);
      setBackendError(null);
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        setPackages([]);
        // Marcar backend como offline si hay error de conexión
        setBackendStatus('offline');
      }
    } finally {
      setAdvLoading(false);
      setLoading(false);
      fetchAbort.current = null;
    }
  }

  function hasAdvancedFilters() {
    return Object.values(filters).some((v) => v && v.toString().trim() !== "");
  }

  function handleFilterChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target as HTMLInputElement;
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  function handleApplyFilters() {
    fetchAdvanced();
  }

  function handleClearFilters() {
    setFilters({
      titulo: "",
      descripcion: "",
      referencia: "",
      precioMinimo: "",
      precioMaximo: "",
      limitePersonasMinimo: "",
      limitePersonasMaximo: "",
      localizacionId: "",
    });
    fetchPackages(query);
  }



    function handlePageChange(page: number) {
      setCurrentPage(page);
      fetchPackages(query, page);
      // Scroll al inicio de la página
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

  // Ya no hacemos búsquedas automáticas al tipear. La búsqueda se ejecuta
  // únicamente cuando el usuario pulsa el botón de búsqueda o presiona Enter.
  useEffect(() => {
    return () => {
      if (fetchAbort.current) {
        fetchAbort.current.abort();
      }
    };
  }, []);

  return (
    <div className="home-page">
      <Header
        searchQuery={query}
        onSearchQueryChange={setQuery}
        onSearch={fetchPackages}
        onFilterToggle={() => setShowFilters(s => !s)}
        showFilters={showFilters}
        onMyReservations={localStorage.getItem("token") ? () => setShowMyReservations(!showMyReservations) : undefined}
      />

      {showFilters && (
        <div className="advanced-filters">
          <div className="filters-grid">
            <div>
              <label>Título</label>
              <input
                name="titulo"
                value={filters.titulo}
                onChange={handleFilterChange}
              />
            </div>
            <div>
              <label>Descripción</label>
              <input
                name="descripcion"
                value={filters.descripcion}
                onChange={handleFilterChange}
              />
            </div>
            <div>
              <label>Referencia</label>
              <input
                name="referencia"
                value={filters.referencia}
                onChange={handleFilterChange}
              />
            </div>
            <div>
              <label>Precio mínimo</label>
              <input
                name="precioMinimo"
                value={filters.precioMinimo}
                onChange={handleFilterChange}
                type="number"
              />
            </div>
            <div>
              <label>Precio máximo</label>
              <input
                name="precioMaximo"
                value={filters.precioMaximo}
                onChange={handleFilterChange}
                type="number"
              />
            </div>
            <div>
              <label>Límite personas mínimo</label>
              <input
                name="limitePersonasMinimo"
                value={filters.limitePersonasMinimo}
                onChange={handleFilterChange}
                type="number"
              />
            </div>
            <div>
              <label>Límite personas máximo</label>
              <input
                name="limitePersonasMaximo"
                value={filters.limitePersonasMaximo}
                onChange={handleFilterChange}
                type="number"
              />
            </div>
            <div>
              <label>Localización</label>
              <select
                name="localizacionId"
                value={filters.localizacionId}
                onChange={handleFilterChange}
              >
                <option value="">-- Todas las localizaciones --</option>
                {localizaciones.map((loc: any) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.nombre || `Localización ${loc.id}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="filters-actions">
            <button
              onClick={handleApplyFilters}
              disabled={!hasAdvancedFilters()}
            >
              Aplicar
            </button>
            <button onClick={handleClearFilters}>Limpiar</button>
          </div>
        </div>
      )}
      
      {backendStatus === 'offline' && (
        <div className="backend-status-alert offline">
          ⚠️ El servidor está encendiendo, espera un momento por favor.
        </div>
      )}
      {backendStatus === 'online' && showOnlineAlert && (
        <div className="backend-status-alert online">
          ✓ Servidor conectado
        </div>
      )}
      
      <div className="hero">
        <div className="hero-inner">
          <h1>Explora paquetes y experiencias</h1>
          <p>Encuentra actividades, tours y escapadas hechas para ti.</p>
        </div>
        <button
          className="down-btn"
          aria-label="Bajar al contenido"
          onClick={() =>
            document
              .getElementById("home-main")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          ↓
        </button>
      </div>

      {showMyReservations && (
        <div style={{ background: 'white', borderBottom: '1px solid #e5e7eb' }}>
          <MyReservations />
        </div>
      )}

      <main id="home-main" className="home-main">
        {backendError ? (
          <div className="error-message" style={{ 
            padding: '20px', 
            margin: '20px', 
            backgroundColor: '#fee', 
            border: '1px solid #fcc', 
            borderRadius: '8px',
            color: '#c33',
            textAlign: 'center'
          }}>
            ❌ {backendError}
          </div>
        ) : packages.length > 0 ? (
          <>
            {/* Si ya hay resultados mostramos la lista y solo un banner sutil mientras carga */}
            {loading && (
              <div className="loading-banner">Buscando paquetes...</div>
            )}
            <div className="packages-grid">
              {packages.map((p) => (
                <PackageCard key={p.id} paquete={p} />
              ))}
            </div>
            <Pagination
              currentPage={currentPage + 1}
              totalPages={totalPages}
              onPageChange={(page) => handlePageChange(page - 1)}
            />
          </>
        ) : loading ? (
          <div>Buscando paquetes...</div>
        ) : (
          <div>No se encontraron paquetes.</div>
        )}
      </main>
      <Chatbot />
    </div>
  );
}
