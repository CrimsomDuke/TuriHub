import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import PackageCard from "../components/PackageCard";
import "../styles/home.css";
import "../styles/package-card.css";
import "../components/Chatbot";
import type { Paquete } from "../types/Paquete";
import Chatbot from "../components/Chatbot";
import { getGuiaByUserId } from "../services/guia";
import { getMe } from "../services/user";

export default function Home() {
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize] = useState(12);

  // Ref para manejo de cancelación de fetch
  const fetchAbort = useRef<AbortController | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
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
  const navigate = useNavigate();

  function filenameFromPath(p?: string) {
    if (!p) return null;
    return p.split(/[/\\]+/).pop() ?? null;
  }
  // logout: eliminar token y navegar a login
  function handleLogout() {
    localStorage.removeItem("token");
    setMenuOpen(false);
    navigate("/login");
  }

  async function fetchPackages(q = "") {
    if (fetchAbort.current) {
      fetchAbort.current.abort();
    }
    const controller = new AbortController();
    fetchAbort.current = controller;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `/api/paquetes/search?search=${encodeURIComponent(
          q
        )}&page=0&pageSize=${pageSize}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          signal: controller.signal,
        }
      );

      if (!res.ok) {
        setPackages([]);
        return;
      }

      const data = await res.json();
      if (data?.success === false) {
        setPackages([]);
        return;
      }

      const content = (data?.content ?? []) as Paquete[];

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
            const filename = filenameFromPath(imagePath);
            const imageUrl = filename ? `/turihub_media/${filename}` : null;
            return { ...p, imageUrl };
          } catch (err: any) {
            if (err?.name === "AbortError") throw err; // propagar para cancelar Promise.all
            console.error("Error fotos paquete", id, err);
            return { ...p, imageUrl: null };
          }
        })
      );

      setPackages(withImages);
    } catch (e: any) {
      if (e?.name === "AbortError") {
        // petición cancelada, no hay que mostrar error
        return;
      }
      console.error("Error fetching paquetes", e);
      setPackages([]);
    } finally {
      setLoading(false);
      fetchAbort.current = null;
    }
  }

  useEffect(() => {
    fetchPackages();
  }, []);

  // Cargar localizaciones desde el backend para el combobox
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = localStorage.getItem("token");
        // Cargar todas las localizaciones disponibles (sin filtro de búsqueda)
        const res = await fetch(
          "/api/localizaciones/search?search=&page=0&pageSize=100",
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.content) && mounted) {
          setLocalizaciones(json.content);
        }
      } catch (e) {
        console.error("Error cargando localizaciones", e);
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
    try {
      const token = localStorage.getItem("token");
      const qs = buildAdvancedParams();
      const res = await fetch(`/api/paquetes/advanced-search?${qs}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        signal: controller.signal,
      });
      if (!res.ok) {
        setPackages([]);
        return;
      }
      const data = await res.json();
      const content = (data?.content ?? []) as Paquete[];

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
            const filename = filenameFromPath(imagePath);
            const imageUrl = filename ? `/turihub_media/${filename}` : null;
            return { ...p, imageUrl };
          } catch (err: any) {
            if (err?.name === "AbortError") throw err;
            console.error("Error fotos paquete", id, err);
            return { ...p, imageUrl: null };
          }
        })
      );

      setPackages(withImages);
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        console.error("Error advanced search", e);
        setPackages([]);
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



async function checkGuia() {
  try {
    const userData = await getMe();
    const userId = userData.id.toString();
    console.log("Usuario actual ID:", userId);
    const guiaData = await getGuiaByUserId(userId);

    // Verificar tanto success como errorMessage
    if (guiaData && guiaData.success === true && !guiaData.errorMessage && guiaData.data) {
      console.log("Bienvenido al home guía", guiaData);
      // Usuario SÍ es guía, se queda en home
    } else {
      console.log("Usuario no registrado como guía, redirigiendo...");
      navigate("/guia/form");
    }
  } catch (error) {
    console.error("Error verificando guía:", error);
    // Si hay error de red, redirigir
    navigate("/guia/form");
  }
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
      <header className="home-header">
        <div className="brand">
          <Link to="/home">TuriHub</Link>
        </div>

        <div className="search-area">
          <input
            aria-label="Buscar paquetes"
            placeholder="Buscar destino, actividad, fecha..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchPackages(query);
            }}
            className="search-input"
          />
          <button
            className="search-btn"
            title="Buscar"
            onClick={() => fetchPackages(query)}
            aria-label="Buscar"
          >
            🔍
          </button>
          <button
            className="filter-btn"
            title="Filtros"
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
          >
            ⚙️
          </button>
        </div>

        {/* menu hamburguesa */}
        <div className="header-menu">
          <button
            className="menu-btn"
            aria-label="Abrir menú"
            onClick={() => setMenuOpen((s) => !s)}
          >
            <span className="hamburger" />
          </button>

          {menuOpen && (
            <div className="menu-dropdown" role="menu">
              <button
                className="menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  checkGuia();
                }}
              >
                Convertirse en guía
              </button>
              <button className="menu-item danger" onClick={handleLogout}>
                Salir
              </button>
            </div>
          )}
        </div>
      </header>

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

      {}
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

      <main id="home-main" className="home-main">
        {packages.length > 0 ? (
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
