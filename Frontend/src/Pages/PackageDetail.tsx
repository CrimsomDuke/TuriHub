import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { Paquete, PaqueteFoto } from "../types/Paquete";
import "../styles/package-card.css";
import "../styles/package-detail.css";

export default function PackageDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [paquete, setPaquete] = useState<Paquete | null>(null);
  const [fotos, setFotos] = useState<PaqueteFoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [mainImageUrl, setMainImageUrl] = useState<string | null>(null);
  const token = localStorage.getItem("token");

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
          <div className="image-wrapper" style={{ aspectRatio: "16/9" }}>
            <img
              src={mainImageUrl ?? "/placeholder.jpg"}
              alt={paquete.titulo}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.jpg")}
            />
          </div>
          <div className="content">
            <h2>{paquete.titulo}</h2>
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