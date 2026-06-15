import React, { useEffect, useRef } from "react";
import PackageCard from "../components/PackageCard";
import MyReservations from "../components/MyReservations";
import Pagination from "../components/Pagination";
import "../styles/home_styles.css";
import "../styles/package-card.css";
import "../components/Chatbot";
import Chatbot from "../components/Chatbot";
import Header from "../components/Header";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchPackages,
  fetchAdvancedPackages,
  fetchLocalizaciones,
  setQuery,
  toggleShowFilters,
  toggleShowMyReservations,
  setFilter,
  clearFilters,
  type FiltersState,
} from "../store/packagesSlice";

export default function Home() {
  const dispatch = useAppDispatch();
  const {
    packages,
    loading,
    currentPage,
    totalPages,
    query,
    showFilters,
    showMyReservations,
    filters,
    localizaciones,
  } = useAppSelector((state) => state.packages);

  const abortRef = useRef<(() => void) | null>(null);

  function doFetch(q: string, page: number) {
    abortRef.current?.();
    const promise = dispatch(fetchPackages({ query: q, page }));
    abortRef.current = () => promise.abort();
  }

  function doAdvancedFetch() {
    abortRef.current?.();
    const promise = dispatch(fetchAdvancedPackages({ filters }));
    abortRef.current = () => promise.abort();
  }

  useEffect(() => {
    doFetch("", 0);
    dispatch(fetchLocalizaciones());
    return () => { abortRef.current?.(); };
  }, []);

  function hasAdvancedFilters() {
    return Object.values(filters).some((v) => v && v.toString().trim() !== "");
  }

  function handleFilterChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target as HTMLInputElement;
    dispatch(setFilter({ name: name as keyof FiltersState, value }));
  }

  function handleApplyFilters() {
    doAdvancedFetch();
  }

  function handleClearFilters() {
    dispatch(clearFilters());
    doFetch(query, 0);
  }

  function handlePageChange(page: number) {
    doFetch(query, page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="home-page">
      <Header
        searchQuery={query}
        onSearchQueryChange={(q) => dispatch(setQuery(q))}
        onSearch={(q) => doFetch(q, 0)}
        onFilterToggle={() => dispatch(toggleShowFilters())}
        showFilters={showFilters}
        onMyReservations={
          localStorage.getItem("token")
            ? () => dispatch(toggleShowMyReservations())
            : undefined
        }
      />

      {showFilters && (
        <div className="advanced-filters">
          <div className="filters-grid">
            <div>
              <label>Título</label>
              <input name="titulo" value={filters.titulo} onChange={handleFilterChange} />
            </div>
            <div>
              <label>Descripción</label>
              <input name="descripcion" value={filters.descripcion} onChange={handleFilterChange} />
            </div>
            <div>
              <label>Referencia</label>
              <input name="referencia" value={filters.referencia} onChange={handleFilterChange} />
            </div>
            <div>
              <label>Precio mínimo</label>
              <input name="precioMinimo" value={filters.precioMinimo} onChange={handleFilterChange} type="number" />
            </div>
            <div>
              <label>Precio máximo</label>
              <input name="precioMaximo" value={filters.precioMaximo} onChange={handleFilterChange} type="number" />
            </div>
            <div>
              <label>Límite personas mínimo</label>
              <input name="limitePersonasMinimo" value={filters.limitePersonasMinimo} onChange={handleFilterChange} type="number" />
            </div>
            <div>
              <label>Límite personas máximo</label>
              <input name="limitePersonasMaximo" value={filters.limitePersonasMaximo} onChange={handleFilterChange} type="number" />
            </div>
            <div>
              <label>Localización</label>
              <select name="localizacionId" value={filters.localizacionId} onChange={handleFilterChange}>
                <option value="">-- Todas las localizaciones --</option>
                {localizaciones.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.nombre || `Localización ${loc.id}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="filters-actions">
            <button onClick={handleApplyFilters} disabled={!hasAdvancedFilters()}>
              Aplicar
            </button>
            <button onClick={handleClearFilters}>Limpiar</button>
          </div>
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
          onClick={() => document.getElementById("home-main")?.scrollIntoView({ behavior: "smooth" })}
        >
          ↓
        </button>
      </div>

      {showMyReservations && (
        <div style={{ background: "white", borderBottom: "1px solid #e5e7eb" }}>
          <MyReservations />
        </div>
      )}

      <main id="home-main" className="home-main">
        {packages.length > 0 ? (
          <>
            {loading && <div className="loading-banner">Buscando paquetes...</div>}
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
