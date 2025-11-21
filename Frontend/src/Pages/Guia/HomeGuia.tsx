import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Paquete } from "../../types/Paquete";
import PaqueteGuiaCard from "../../components/Guia/PaqueteGuiaCard";
import { getMe } from "../../services/user";
import { getGuiaByUserId } from "../../services/guia";
import { getPaquetesByGuiaId, cancelePaqueteById } from '../../services/paquete';
import { MEDIA_SERVER_URL } from "../../services/url";
import "../../styles/Home.css";
import "../../styles/header.css";

export default function HomeGuia() {
  const [packages, setPackages] = useState<Paquete[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize] = useState(12);
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Ref para manejo de cancelación de fetch
  const fetchAbort = useRef<AbortController | null>(null);
  const navigate = useNavigate();

  // logout: eliminar token y navegar a login
  function handleLogout() {
    localStorage.removeItem("token");
    setMenuOpen(false);
    navigate("/login");
  }

  // Verificar si el usuario es guía y obtener su ID
  const checkGuiaAndGetId = useCallback(async () => {
    try {
      const userData = await getMe();
      const userId = userData.id.toString();
      console.log("Usuario actual ID:", userId);
      const guiaData = await getGuiaByUserId(userId);

      // Verificar tanto success como errorMessage
      if (guiaData && guiaData.success === true && !guiaData.errorMessage && guiaData.data) {
        console.log("Guía verificado correctamente:", guiaData);
        const resolvedGuiaId = (guiaData.data.userId ?? guiaData.data.id);
        const numericGuiaId = typeof resolvedGuiaId === 'string' ? Number(resolvedGuiaId) : resolvedGuiaId;
        console.log('[HomeGuia] guiaId resuelto para consulta de paquetes:', numericGuiaId);
        return numericGuiaId as number;
      } else {
        console.log("Usuario no registrado como guía, redirigiendo...");
        navigate("/guia/form");
        return null;
      }
    } catch (error) {
      console.error("Error verificando guía:", error);
      navigate("/guia/form");
      return null;
    }
  }, [navigate]);

  // Log de cambio de estado de paquetes
  useEffect(() => {
    console.log('[HomeGuia] state packages len:', packages.length);
    if (packages.length > 0) {
      console.log('[HomeGuia] state packages ids/títulos:', packages.map(p => ({ id: p.id, titulo: p.titulo })));
    }
  }, [packages]);

  // Obtener los paquetes del guía
  const fetchGuiaPackages = useCallback(async (guiaId: number) => {
    if (fetchAbort.current) {
      fetchAbort.current.abort();
    }
    const controller = new AbortController();
    fetchAbort.current = controller;
    setLoading(true);
    
    try {
      console.log('[HomeGuia] fetching paquetes', { guiaId, page: 0, pageSize });
      const data = await getPaquetesByGuiaId(guiaId, 0, pageSize);
      console.log('[HomeGuia] api response success:', data?.success, 'content len:', Array.isArray(data?.content) ? data.content.length : 'n/a');
      
      if (data?.success === false) {
        setPackages([]);
        return;
      }

      const content = (data?.content ?? []) as Paquete[];
      if (!Array.isArray(content)) {
        console.warn('[HomeGuia] content no es un array, valor recibido:', data?.content);
      }
      console.log('[HomeGuia] content sample (ids/títulos):', Array.isArray(content) ? content.map(p => ({ id: p.id, titulo: p.titulo })) : 'n/a');
      const token = localStorage.getItem("token");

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
            // Construir URL completa usando MEDIA_SERVER_URL
            const imageUrl = imagePath ? `${MEDIA_SERVER_URL}${imagePath}` : null;
            return { ...p, imageUrl };
          } catch (err: unknown) {
            if (err instanceof Error && err.name === "AbortError") throw err; // propagar para cancelar Promise.all
            console.error("Error fotos paquete", id, err);
            return { ...p, imageUrl: null };
          }
        })
      );

      console.log('[HomeGuia] paquetes listos para pintar:', withImages.length);
      setPackages(withImages);
    } catch (e: unknown) {
      if (e instanceof Error && e.name === "AbortError") {
        // petición cancelada, no hay que mostrar error
        return;
      }
      console.error("Error fetching paquetes del guía", e);
      setPackages([]);
    } finally {
      setLoading(false);
      fetchAbort.current = null;
    }
  }, [pageSize]);

  // Navegar al formulario de crear paquete
  function handleAddPackage() {
    navigate("/guia/paquete");
  }

  const cancelePaqueteByIdHandler = async (paqueteId: number) => {
      try {
          console.log('[HomeGuia] Cancelando paquete ID:', paqueteId);
          await cancelePaqueteById(paqueteId);
          console.log('[HomeGuia] Paquete cancelado exitosamente');
          
          // Actualizar el estado local removiendo el paquete cancelado
          setPackages(prevPackages => 
              prevPackages.filter(paquete => paquete.id !== paqueteId)
          );
          
          // Opcional: mostrar mensaje de éxito
          console.log('[HomeGuia] Paquete removido de la lista local');
          
      } catch (error) {
          console.error('[HomeGuia] Error cancelando paquete:', error);
          // Opcional: mostrar mensaje de error al usuario
          alert('Error al cancelar el paquete. Inténtalo de nuevo.');
      }
  }


  // Inicializar al cargar el componente
  useEffect(() => {
    const initGuiaHome = async () => {
      const guiaId = await checkGuiaAndGetId();
      if (guiaId) {
        await fetchGuiaPackages(guiaId);
      }
    };

    initGuiaHome();
  }, [checkGuiaAndGetId, fetchGuiaPackages]);

  // Recargar paquetes cuando la ventana recibe focus (usuario regresa de crear paquete)
  useEffect(() => {
    const handleFocus = async () => {
      console.log('[HomeGuia] Window focus detected, reloading packages');
      const guiaId = await checkGuiaAndGetId();
      if (guiaId) {
        await fetchGuiaPackages(guiaId);
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [checkGuiaAndGetId, fetchGuiaPackages]);

  // Cleanup al desmontar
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
          <Link to="/guia/home">TuriHub Guía</Link>
        </div>

        <div className="search-area">
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <h2 style={{ margin: 0, color: '#073642', fontSize: '1.2rem' }}>
              Mis Paquetes Turísticos
            </h2>
          </div>
        </div>
      </header>

      {/* Hero section adaptado para guías */}
      <div className="hero">
        <div className="hero-inner">
          <h1>Panel de Control - Guía Turístico</h1>
          <p>Gestiona tus paquetes turísticos, revisa reservas y administra tu negocio desde aquí.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="header-menu">
            <button
              className="menu-btn"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menú de usuario"
            >
              <span className="hamburger"></span>
              <span className="hamburger"></span>
              <span className="hamburger"></span>
            </button>

            {menuOpen && (
              <div className="menu-dropdown">
                <button className="menu-item" onClick={() => navigate("/user/panel")}>
                  Mi Perfil
                </button>
                <button className="menu-item" onClick={() => navigate("/home")}>
                  Vista Usuario
                </button>
                <button className="menu-item danger" onClick={handleLogout}>
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>
          
          <button
            className="add-package-btn"
            onClick={handleAddPackage}
            style={{
              background: 'linear-gradient(90deg, #059669, #10b981)',
              color: '#fff',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.95rem',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(5, 150, 105, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.3)';
            }}
          >
            + Agregar Paquete
          </button>
        </div>
      </div>

      <main id="home-main" className="home-main">
        {packages.length > 0 ? (
          <div className="packages-grid">
            {packages.map((paquete) => (
              <PaqueteGuiaCard 
                key={paquete.id} 
                paquete={paquete}
                onEdit={(id) => navigate(`/paquete/${id}/edit`)}
                onDelete={(id) => cancelePaqueteByIdHandler(id)}
                onToggleStatus={(id, status) => {
                  // Aquí puedes implementar la lógica de cambio de estado
                  console.log('Cambiar estado del paquete:', id, status);
                }}
              />
            ))}
          </div>
        ) : loading ? (
          <div>Cargando tus paquetes...</div>
        ) : (
          <div>
            <p>Aún no tienes paquetes turísticos creados.</p>
            <p>¡Crea tu primer paquete para comenzar a recibir reservas!</p>
          </div>
        )}
      </main>
    </div>
  );
}
