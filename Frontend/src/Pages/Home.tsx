import React, { useEffect, useState, useRef } from "react";
import { Link,useNavigate } from "react-router-dom";
import PackageCard from "../components/PackageCard";
import "../styles/home.css";
import "../styles/package-card.css";
import type { Paquete } from "../types/Paquete";

export default function Home() {
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize] = useState(12);
  
  // Refs para manejo de debounce y cancelación de fetch
  const fetchAbort = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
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
    // cancelar petición anterior si existe
    if (fetchAbort.current) {
      fetchAbort.current.abort();
    }
    const controller = new AbortController();
    fetchAbort.current = controller;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `/api/paquetes/search?search=${encodeURIComponent(q)}&page=0&pageSize=${pageSize}`,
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

  useEffect(() => { fetchPackages(); }, []);

  useEffect(() => {
    // debounce manual: limpia timeout previo y cancela request en curso
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      fetchPackages(query);
    }, 350);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      // cancelar petición en curso cuando query cambia
      if (fetchAbort.current) {
        fetchAbort.current.abort();
      }
    };
  }, [query]);

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="brand"><Link to="/home">TuriHub</Link></div>

        <div className="search-area">
          <input aria-label="Buscar paquetes" placeholder="Buscar destino, actividad, fecha..." value={query} onChange={(e)=>setQuery(e.target.value)} className="search-input"/>
          <button className="filter-btn" title="Filtros">⚙️</button>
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
                  // aún sin funcionalidad, solo cierra el menú por ahora
                  setMenuOpen(false);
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

      {}
      <div className="hero">
        <div className="hero-inner">
          <h1>Explora paquetes y experiencias</h1>
          <p>Encuentra actividades, tours y escapadas hechas para ti.</p>
        </div>
        <button
          className="down-btn"
          aria-label="Bajar al contenido"
          onClick={() => document.getElementById("home-main")?.scrollIntoView({ behavior: "smooth" })}
        >
          ↓
        </button>
      </div>

      <main id="home-main" className="home-main">
        {packages.length > 0 ? (
          <>
            {/* Si ya hay resultados mostramos la lista y solo un banner sutil mientras carga */}
            {loading && <div className="loading-banner">Buscando paquetes...</div>}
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
    </div>
  );
}