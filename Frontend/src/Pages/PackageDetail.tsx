import React, { useEffect, useState, useRef, useCallback } from "react";
/// <reference types="google.maps" />
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useParams, useNavigate, Link, useSearchParams } from "react-router-dom";
import { API_BASE_URL, resolveImageUrl } from "../services/url";
import { getMe } from "../services/user";
import type { Paquete, PaqueteFoto } from "../types/Paquete";
import type { PaqueteUserReviewDTO, GuiaUserReviewDTO } from "../types/Review";
import ReviewCard from "../components/ReviewCard";
import ReviewForm from "../components/ReviewForm";
import GuiaReviewCard from "../components/GuiaReviewCard";
import GuiaReviewForm from "../components/GuiaReviewForm";
import ReserveModal from "../components/ReserveModal";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchMiPosicion, fetchLogros, fetchRanking, fetchRankingPaquetes } from "../store/rankingSlice";
import "../styles/package-card.css";
import "../styles/package-detail.css";
import "../styles/reviews.css";


const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Helper para normalizar rutas de imágenes
const normalizeImagePath = (path: string): string | null => {
  if (!path) return null;
  // Si ya es una ruta relativa correcta (/media/... o /images/...), devolverla tal cual
  if (path.startsWith('/media/') || path.startsWith('/images/')) {
    return path;
  }
  return null;
};

// Configure Google Maps loader once globally
if (typeof window !== 'undefined') {
  setOptions({ key: GOOGLE_MAPS_API_KEY, v: 'weekly' });
}

export default function PackageDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const source = searchParams.get('source');
  const [paquete, setPaquete] = useState<Paquete | null>(null);
  const [fotos, setFotos] = useState<PaqueteFoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [mainImageUrl, setMainImageUrl] = useState<string | null>(null);
  const [reviews, setReviews] = useState<PaqueteUserReviewDTO[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsPage, setReviewsPage] = useState(0);
  const [reviewsTotalPages, setReviewsTotalPages] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const token = localStorage.getItem("token");
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMap = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const [mapInitialized, setMapInitialized] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userHasReview, setUserHasReview] = useState(false);
  
  // Guia reviews state
  const [guiaReviews, setGuiaReviews] = useState<GuiaUserReviewDTO[]>([]);
  const [guiaReviewsLoading, setGuiaReviewsLoading] = useState(false);
  const [guiaReviewsPage, setGuiaReviewsPage] = useState(0);
  const [guiaReviewsTotalPages, setGuiaReviewsTotalPages] = useState(0);
  const [totalGuiaReviews, setTotalGuiaReviews] = useState(0);
  const [showGuiaReviewForm, setShowGuiaReviewForm] = useState(false);
  const [userHasGuiaReview, setUserHasGuiaReview] = useState(false);

  // Formatear precio según la moneda que devuelve la API.
  // La API puede enviar `monedaCodigo` o un objeto `moneda: { codigo: 'USD' }`.
  const currencyCode = paquete?.monedaCodigo ?? paquete?.moneda?.codigo ?? "USD";
  // Solo se soporta USD: forzamos locale a en-US para simplificar el formateo
  const locale = "en-US";
  const formattedPrice = paquete?.precio != null
    ? new Intl.NumberFormat(locale || undefined, { style: "currency", currency: currencyCode }).format(paquete.precio)
    : null;

  // Función para formatear fechas
  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString('es', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    } catch {
      return "—";
    }
  };

  useEffect(() => {
    if (!id) {
      navigate(source === 'guia' ? '/guia/home' : '/home');
      return;
    }
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    (async () => {
      try {
        // GET user info
        if (token) {
          try {
            const user = await getMe();
            setUserId(user.id);
            
            // Check if user already has a review for this package
            const reviewCheckRes = await fetch(
              `/api/reviews/paquete-user-reviews/by-paquete-and-user/${id}/${user.id}`,
              { headers }
            );
            const reviewCheckJson = await reviewCheckRes.json();
            setUserHasReview(reviewCheckJson?.success === true);
          } catch (err) {
            console.error("Error fetching user info:", err);
          }
        }

        // GET paquete (StandardResult -> data)
        const res = await fetch(`${API_BASE_URL}/api/paquetes/${id}`, { headers });
        const json = await res.json();
        if (!res.ok || json?.success === false) {
          navigate(source === 'guia' ? '/guia/home' : '/home'); // o mostrar mensaje
          return;
        }
        const data = json?.data ?? null;
        setPaquete(data);

        // GET fotos (PagedResponse -> content)
        const fotosRes = await fetch(`${API_BASE_URL}/api/paquetes/${id}/fotos`, { headers });
        const fotosJson = await fotosRes.json();
        const content = fotosJson?.content ?? [];
        setFotos(content);

        // GET reviews
        fetchReviews(0);
        
        // GET guia reviews if guia exists
        if (data?.guiaId) {
          fetchGuiaReviews(data.guiaId, 0);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate, token, source]);

  // Fetch reviews function
  const fetchReviews = useCallback(async (page: number) => {
    if (!id) return;
    setReviewsLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const res = await fetch(`${API_BASE_URL}/api/reviews/paquete-user-reviews/by-paquete/${id}?page=${page}&pageSize=6`, { headers });
      const json = await res.json();
      
      if (json?.success && json.content) {
        if (page === 0) {
          setReviews(json.content);
        } else {
          setReviews(prev => [...prev, ...json.content]);
        }
        setReviewsPage(page);
        setReviewsTotalPages(json.totalPages ?? 0);
        setTotalReviews(json.totalElements ?? 0);
        
        // Calculate average rating
        if (json.content.length > 0) {
          const avg = json.content.reduce((sum: number, r: PaqueteUserReviewDTO) => sum + r.rating, 0) / json.content.length;
          setAverageRating(avg);
        }
      }
    } catch (err) {
        console.error("Error fetching reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  }, [id, token]);

  const loadMoreReviews = () => {
    if (reviewsPage < reviewsTotalPages - 1) {
      fetchReviews(reviewsPage + 1);
    }
  };

  const handleReviewSuccess = () => {
    setShowReviewForm(false);
    setUserHasReview(true);
    // Reload reviews to show the new one
    fetchReviews(0);
    // Invalidate ranking — review awards gamification points
    if (user?.id) {
      dispatch(fetchMiPosicion(user.id));
      dispatch(fetchLogros(user.id));
      dispatch(fetchRanking({ temporadaId: null }));
      dispatch(fetchRankingPaquetes('popularidad'));
    }
  };

  // Fetch guia reviews function
  const fetchGuiaReviews = async (guiaId: number, page: number) => {
    setGuiaReviewsLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      const res = await fetch(`${API_BASE_URL}/api/reviews/guia-user-reviews/by-guia/${guiaId}?page=${page}&pageSize=6`, { headers });
      const json = await res.json();
      
      if (json?.success && json.content) {
        if (page === 0) {
          setGuiaReviews(json.content);
        } else {
          setGuiaReviews(prev => [...prev, ...json.content]);
        }
        setGuiaReviewsPage(page);
        setGuiaReviewsTotalPages(json.totalPages ?? 0);
        setTotalGuiaReviews(json.totalElements ?? 0);
      }
    } catch (err) {
        console.error("Error fetching guia reviews:", err);
    } finally {
      setGuiaReviewsLoading(false);
    }
  };

  const loadMoreGuiaReviews = () => {
    if (paquete?.guiaId && guiaReviewsPage < guiaReviewsTotalPages - 1) {
      fetchGuiaReviews(paquete.guiaId, guiaReviewsPage + 1);
    }
  };

  const handleGuiaReviewSuccess = () => {
    setShowGuiaReviewForm(false);
    setUserHasGuiaReview(true);
    // Reload guia reviews to show the new one
    if (paquete?.guiaId) {
      fetchGuiaReviews(paquete.guiaId, 0);
    }
  };

  useEffect(() => {
    if (fotos.length > 0) {
      const imagePath = fotos[0].imagePath || "";
      // Normalizar ruta y construir URL completa
      const imageUrl = resolveImageUrl(imagePath) ?? "/placeholder.jpg";
      setMainImageUrl(imageUrl);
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
            console.error("Error updating map:", e);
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
        console.error("Error initializing map:", e);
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
      } catch (e) {
        console.error("Error cleaning up map marker:", e);
      }
    };
  }, [paquete, showMap]);

  if (loading) return <div style={{ padding: 20 }}>Cargando...</div>;
  if (!paquete) return <div style={{ padding: 20 }}>Paquete no encontrado.</div>;

  return (
    <div className="home-page" style={{ maxWidth: 900, margin: "24px auto" }}>
      <div style={{ marginBottom: 12 }}>
        <Link to={source === 'guia' ? '/guia/home' : '/home'}>← Volver</Link>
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
              <strong>Guía:</strong>{" "}
              {paquete.guia?.user
                ? `${paquete.guia.user.firstName} ${paquete.guia.user.lastName}`
                : "—"}
              <br />
              <strong>Fecha inicio:</strong> {formatDate(paquete.fechaInicio)}
              <br />
              <strong>Fecha fin:</strong> {formatDate(paquete.fechaFin)}
              <br />
              <strong>Localización:</strong> {paquete.localizacion?.nombre ?? "—"}
            </div>

            <button 
              className="reserve-btn"
              onClick={() => {
                if (!token) {
                  // Si no hay token, redirigir al login
                  navigate('/login');
                  return;
                }
                setShowReserveModal(true);
              }}
              style={{
                marginTop: 20,
                width: '100%',
                padding: '14px 24px',
                background: 'linear-gradient(135deg, #e91e63 0%, #c2185b 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(233, 30, 99, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 18px rgba(233, 30, 99, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(233, 30, 99, 0.3)';
              }}
            >
              {token ? 'Reserve' : 'Iniciar sesión para reservar'}
            </button>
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
                const imagePath = f.imagePath || "";
                // Normalizar ruta y construir URL completa
                const url = resolveImageUrl(imagePath) ?? "/placeholder.jpg";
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

        {/* Reviews Section */}
        <section className="reviews-section">
          <div className="reviews-header">
            <div className="reviews-rating-summary">
              <span className="reviews-rating-icon">★</span>
              <span className="reviews-rating-number">
                {averageRating > 0 ? averageRating.toFixed(1) : "—"}
              </span>
              <span className="reviews-count">
                · {totalReviews} {totalReviews === 1 ? "reseña" : "reseñas"}
              </span>
            </div>
            {userId && !userHasReview && !showReviewForm && (
              <button
                className="reviews-add-btn"
                onClick={() => setShowReviewForm(true)}
                style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                ✍️ Escribir reseña
              </button>
            )}
          </div>

          {showReviewForm && userId && (
            <ReviewForm
              paqueteId={Number(id)}
              userId={userId}
              onSuccess={handleReviewSuccess}
              onCancel={() => setShowReviewForm(false)}
            />
          )}

          {reviewsLoading && reviews.length === 0 ? (
            <div className="reviews-loading">Cargando reseñas...</div>
          ) : reviews.length > 0 ? (
            <>
              <div className="reviews-grid">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
              
              {reviewsPage < reviewsTotalPages - 1 && (
                <div className="reviews-show-more">
                  <button
                    className="reviews-show-more-btn"
                    onClick={loadMoreReviews}
                    disabled={reviewsLoading}
                  >
                    {reviewsLoading ? "Cargando..." : "Mostrar más reseñas"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="reviews-empty">
              <div className="reviews-empty-icon">💬</div>
              <h3>Aún no hay reseñas</h3>
              <p>Sé el primero en compartir tu experiencia</p>
            </div>
          )}
        </section>

        {/* Guide Reviews Section */}
        {paquete?.guia && (
          <section className="reviews-section" style={{ marginTop: 24 }}>
            <div className="reviews-header">
              <div>
                <h3 style={{ margin: 0, marginBottom: 4 }}>
                  Comentarios sobre el guía
                </h3>
                <p style={{ 
                  margin: 0, 
                  fontSize: 14, 
                  color: '#6b7280' 
                }}>
                  {paquete.guia.user 
                    ? `${paquete.guia.user.firstName} ${paquete.guia.user.lastName}`
                    : "Guía"}
                  {" · "}
                  {totalGuiaReviews} {totalGuiaReviews === 1 ? "comentario" : "comentarios"}
                </p>
              </div>
              {userId && !userHasGuiaReview && !showGuiaReviewForm && (
                <button
                  className="reviews-add-btn"
                  onClick={() => setShowGuiaReviewForm(true)}
                  style={{
                    padding: '10px 20px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  💬 Comentar sobre el guía
                </button>
              )}
            </div>

            {showGuiaReviewForm && userId && paquete.guiaId && (
              <GuiaReviewForm
                guiaId={paquete.guiaId}
                userId={userId}
                onSuccess={handleGuiaReviewSuccess}
                onCancel={() => setShowGuiaReviewForm(false)}
              />
            )}

            {guiaReviewsLoading && guiaReviews.length === 0 ? (
              <div className="reviews-loading">Cargando comentarios...</div>
            ) : guiaReviews.length > 0 ? (
              <>
                <div className="reviews-grid">
                  {guiaReviews.map((review) => (
                    <GuiaReviewCard key={review.id} review={review} />
                  ))}
                </div>
                
                {guiaReviewsPage < guiaReviewsTotalPages - 1 && (
                  <div className="reviews-show-more">
                    <button
                      className="reviews-show-more-btn"
                      onClick={loadMoreGuiaReviews}
                      disabled={guiaReviewsLoading}
                    >
                      {guiaReviewsLoading ? "Cargando..." : "Mostrar más comentarios"}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="reviews-empty">
                <div className="reviews-empty-icon">💬</div>
                <h3>Aún no hay comentarios sobre el guía</h3>
                <p>Sé el primero en compartir tu opinión</p>
              </div>
            )}
          </section>
        )}
      </div>

      <ReserveModal
        paqueteId={Number(id)}
        paqueteTitulo={paquete?.titulo ?? 'Paquete turístico'}
        paquetePrecio={paquete?.precio ?? 0}
        isOpen={showReserveModal}
        onClose={() => setShowReserveModal(false)}
        onSuccess={() => {
          alert('¡Reserva registrada! Revisa tus puntos en el Ranking 🏆');
        }}
      />
    </div>
    
  );
  
  
}