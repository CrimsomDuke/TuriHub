import React, { useEffect, useState, useRef } from "react";
/// <reference types="google.maps" />
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { Paquete, PaqueteFoto } from "../types/Paquete";
import "../styles/package-card.css";
import "../styles/package-detail.css";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Configure Google Maps loader once globally
if (typeof window !== 'undefined') {
  setOptions({ key: GOOGLE_MAPS_API_KEY, v: 'weekly' });
}

export default function PackageDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [paquete, setPaquete] = useState<Paquete | null>(null);
  const [fotos, setFotos] = useState<PaqueteFoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [mainImageUrl, setMainImageUrl] = useState<string | null>(null);
  const token = localStorage.getItem("token");
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMap = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const [mapInitialized, setMapInitialized] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Formatear precio según la moneda que devuelve la API.
  // La API puede enviar `monedaCodigo` o un objeto `moneda: { codigo: 'USD' }`.
  const currencyCode = paquete?.monedaCodigo ?? paquete?.moneda?.codigo ?? "USD";
  // Solo se soporta USD: forzamos locale a en-US para simplificar el formateo
  const locale = "en-US";
  const formattedPrice = paquete?.precio != null
    ? new Intl.NumberFormat(locale || undefined, { style: "currency", currency: currencyCode }).format(paquete.precio)
    : null;

  useEffect(() => {
    if (!id) {
      navigate("/home");
      return;
    }
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    (async () => {
      try {
        // GET paquete (StandardResult -> data)
        const res = await fetch(`/api/paquetes/${id}`, { headers });
        const json = await res.json();
        if (!res.ok || json?.success === false) {
          console.error("Paquete fetch error", json);
          navigate("/home"); // o mostrar mensaje
          return;
        }
        const data = json?.data ?? null;
        setPaquete(data);

        // GET fotos (PagedResponse -> content)
        const fotosRes = await fetch(`/api/paquetes/${id}/fotos`, { headers });
        const fotosJson = await fotosRes.json();
        const content = fotosJson?.content ?? [];
        setFotos(content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate, token]);

  useEffect(() => {
    if (fotos.length > 0) {
      const fn = (fotos[0].imagePath || "").split(/[/\\]+/).pop();
      const url = fn ? `/turihub_media/${fn}` : paquete?.imageUrl ?? "/placeholder.jpg";
      setMainImageUrl(url);
    } else {
      setMainImageUrl(paquete?.imageUrl ?? "/placeholder.jpg");
    }
  }, [fotos, paquete]);

  // Initialize Google Map for this paquete when localizacion is available
  useEffect(() => {
    if (!paquete?.localizacion || !mapRef.current || !showMap) return;
    const lat = Number(paquete.localizacion.latitud);
    const lng = Number(paquete.localizacion.longitud);

    let cancelled = false;
    setMapLoading(true);

    (async () => {
      try {
        // Import both maps and marker libraries
        const [mapsLib, markerLib] = await Promise.all([
          importLibrary('maps'),
          importLibrary('marker')
        ]);

        if (cancelled) return;

        // @ts-ignore
        const { Map } = mapsLib as any;
        // @ts-ignore
        const { AdvancedMarkerElement } = markerLib as any;

        // create map
        googleMap.current = new Map(mapRef.current!, {
          center: { lat, lng },
          zoom: 12,
          mapId: 'DEMO_MAP_ID' // required for AdvancedMarkerElement
        });

        // create marker
        markerRef.current = new AdvancedMarkerElement({
          map: googleMap.current,
          position: { lat, lng },
          title: paquete.titulo
        });

        // Force map to recenter and resize multiple times to ensure visibility
        const forceMapUpdate = () => {
          if (!googleMap.current) return;
          try {
            google.maps.event.trigger(googleMap.current, 'resize');
            googleMap.current.setCenter({ lat, lng });
            googleMap.current.setZoom(12);
          } catch (e) {
            console.error('Error updating map', e);
          }
        };

        // Trigger updates at different intervals to ensure map renders
        setTimeout(forceMapUpdate, 100);
        setTimeout(forceMapUpdate, 300);
        setTimeout(forceMapUpdate, 600);

        setMapInitialized(true);
        setMapError(null);
        setMapLoading(false);
      } catch (e: any) {
        console.error('Could not initialize package map', e);
        setMapError(String(e?.message ?? e));
        setMapLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      try { 
        if (markerRef.current) {
          // @ts-ignore
          markerRef.current.map = null;
        }
      } catch (e) {}
    };
  }, [paquete, showMap]);

  if (loading) return <div style={{ padding: 20 }}>Cargando...</div>;
  if (!paquete) return <div style={{ padding: 20 }}>Paquete no encontrado.</div>;

  return (
    <div className="home-page" style={{ maxWidth: 900, margin: "24px auto" }}>
      <div style={{ marginBottom: 12 }}>
        <Link to="/home">← Volver</Link>
      </div>

      <div style={{ textAlign: "right", marginBottom: 8 }}>
        <button
          className="down-btn"
          aria-label="Bajar a detalles"
          onClick={() => {
            const el = document.getElementById("package-detail-gallery") || document.getElementById("package-detail-content");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          ↓
        </button>
      </div>

      {/* Scrollable inner area */}
      <div className="package-detail-scroll">
        <div id="package-detail-content" className="package-card" style={{ padding: 0 }}>
          <div className="content" style={{ paddingBottom: 0 }}>
            <h2>{paquete.titulo}</h2>
          </div>
          <div className="image-wrapper" style={{ aspectRatio: "16/9" }}>
            <img
              src={mainImageUrl ?? "/placeholder.jpg"}
              alt={paquete.titulo}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.jpg")}
            />
          </div>
          <div className="content" style={{ paddingTop: 12 }}>
            <p style={{ color: "#6b7280" }}>{paquete.descripcion}</p>
            {formattedPrice && <div className="price">{formattedPrice}</div>}
            <div style={{ marginTop: 12 }}>
              <strong>Fecha inicio:</strong> {paquete.fechaInicio ?? "—"}
              <br />
              <strong>Fecha fin:</strong> {paquete.fechaFin ?? "—"}
              <br />
              <strong>Localización:</strong> {paquete.localizacion?.nombre ?? "—"}
            </div>
          </div>
        </div>

        {/* Map showing paquete location */}
        {paquete?.localizacion?.latitud && paquete?.localizacion?.longitud && (
          <div style={{ marginTop: 16 }}>
            <h4>Ubicación</h4>
            {!showMap ? (
              <button 
                onClick={() => setShowMap(true)}
                style={{ 
                  padding: '12px 24px', 
                  backgroundColor: '#2563eb', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: 8, 
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 500
                }}
              >
                📍 Mostrar ubicación en el mapa
              </button>
            ) : (
              <div style={{ position: 'relative' }}>
                {mapLoading && (
                  <div style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    borderRadius: 8,
                    zIndex: 10
                  }}>
                    Cargando mapa...
                  </div>
                )}
                <div 
                  ref={mapRef} 
                  id="package-map" 
                  style={{ 
                    width: '100%', 
                    minHeight: 300, 
                    height: 300, 
                    borderRadius: 8, 
                    overflow: 'hidden',
                    backgroundColor: '#e5e7eb'
                  }} 
                />
                {mapError && (
                  <div style={{ marginTop: 8, color: '#dc2626', fontSize: 14 }}>
                    Error al cargar el mapa: {mapError}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {fotos.length > 0 && (
          <section id="package-detail-gallery" style={{ marginTop: 16 }}>
            <h4>Galería</h4>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6 }}>
              {fotos.map((f) => {
                const fn = (f.imagePath || "").split(/[/\\]+/).pop();
                const url = fn ? `/turihub_media/${fn}` : "/placeholder.jpg";
                const isActive = mainImageUrl === url;
                return (
                  <img
                    key={f.id}
                    src={url}
                    alt={`foto-${f.id}`}
                    style={{
                      width: 140,
                      height: 90,
                      objectFit: "cover",
                      borderRadius: 8,
                      cursor: "pointer",
                      border: isActive ? "3px solid #2563eb" : "2px solid rgba(0,0,0,0.06)",
                      boxSizing: "border-box",
                    }}
                    onClick={() => setMainImageUrl(url)}
                    onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.jpg")}
                  />
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}