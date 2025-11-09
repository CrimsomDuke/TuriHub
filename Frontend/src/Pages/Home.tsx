import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PackageCard from "../components/PackageCard";
import "../styles/home.css";
import "../styles/package-card.css";



type Paquete = any;

export default function Home() {
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize] = useState(12);

  async function fetchPackages(q = "") {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/paquetes/search?search=${encodeURIComponent(q)}&page=0&pageSize=${pageSize}`
      );
      const data = await res.json();
      const content = data?.content ?? [];
      
      // Traer primera foto para cada paquete (concurrente)
      const packagesWithPhotos = await Promise.all(
        content.map(async (p: any) => {
          const id = p.id ?? p.paqueteId;
          if (!id) return { ...p, imageUrl: null };
          try {
            const fotosRes = await fetch(`/api/paquetes/${id}/fotos`);
            const fotosJson = await fotosRes.json();
            const fotos = fotosJson?.content ?? [];
            const first = fotos[0];
            // el backend expone PaqueteFoto.imagePath
            const imagePath = first?.imagePath ?? first?.url ?? null;
            // si imagePath es relativo, asegúrate que sea accesible (puede necesitar prefijo)
            return { ...p, imageUrl: imagePath ?? null };
          } catch (err) {
            return { ...p, imageUrl: null };
          }
        })
      );
      // PagedResponse: { content: [...], ... }
      setPackages(data?.content ?? []);
    } catch (e) {
      console.error("Error fetching paquetes", e);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPackages();
  }, []);

  // simple debounce
  useEffect(() => {
    const t = setTimeout(() => fetchPackages(query), 350);
    return () => clearTimeout(t);
  }, [query]);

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
            className="search-input"
          />
          <button className="filter-btn" title="Filtros">⚙️</button>
        </div>
        <nav className="home-nav">
          <Link to="/login">Salir</Link>
        </nav>
      </header>

      <main className="home-main">
        {loading ? (
          <div>Buscando paquetes...</div>
        ) : packages.length === 0 ? (
          <div>No se encontraron paquetes.</div>
        ) : (
          <div className="packages-grid">
            {packages.map((p: Paquete) => (
              <PackageCard key={p.id ?? p.paqueteId ?? Math.random()} paquete={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}