import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PaqueteGuiaCard from "../../components/Guia/PaqueteGuiaCard";
import StatusFilter from "../../components/StatusFilter";
import Pagination from "../../components/Pagination";
import { solicitarCancelacionPaqueteById } from '../../services/paquete';
import { useGuiaPackages } from "../../hooks/useGuiaPackagesImproved";
import { API_BASE_URL } from "../../services/url";
import { getMe } from "../../services/user";
import "../../styles/home_styles.css";
import "../../styles/header.css";

export default function HomeGuia() {
  const {
    packages,
    loading,
    currentPage,
    totalPages,
    selectedStatus,
    statusCounts,
    handleStatusChange,
    handlePageChange,
    refresh
  } = useGuiaPackages();
  
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [showOnlineAlert, setShowOnlineAlert] = useState(true);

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
        console.error('Error checking backend status:', err);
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
      }, 5000); // 5 segundos
      
      return () => clearTimeout(timeout);
    }
  }, [backendStatus, showOnlineAlert]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelPaqueteId, setCancelPaqueteId] = useState<number | null>(null);
  const [cancelMotivo, setCancelMotivo] = useState('');
  const [cancelando, setCancelando] = useState(false);
  
  // logout: eliminar token y navegar a login
  function handleLogout() {
    localStorage.removeItem("token");
    setMenuOpen(false);
    navigate("/login");
  }



  // Navegar al formulario de crear paquete
  function handleAddPackage() {
    navigate("/guia/paquete");
  }

  const handleCancelRequest = (paqueteId: number) => {
    setCancelPaqueteId(paqueteId);
    setCancelMotivo('');
    setShowCancelModal(true);
  };

  const cancelePaqueteByIdHandler = async () => {
    if (!cancelPaqueteId || !cancelMotivo.trim()) {
      alert('Por favor, ingresa un motivo para la cancelación.');
      return;
    }

    setCancelando(true);
    try {
      // Obtener datos del usuario para conseguir el guiaId
      const userData = await getMe();
      const guiaId = userData.id;

      await solicitarCancelacionPaqueteById(cancelPaqueteId, guiaId, cancelMotivo.trim());
      
      alert('Solicitud de cancelación enviada exitosamente.');
      setShowCancelModal(false);
      setCancelPaqueteId(null);
      setCancelMotivo('');
      
      // Refrescar la lista de paquetes
      refresh();
      
    } catch (error) {
      console.error('Error al solicitar cancelación:', error);
      alert('Error al enviar la solicitud de cancelación. Inténtalo de nuevo.');
    } finally {
      setCancelando(false);
    }
  };

  const handleCancelModalClose = () => {
    setShowCancelModal(false);
    setCancelPaqueteId(null);
    setCancelMotivo('');
  };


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

      {/* Hero section adaptado para guías */}
      <div className="hero">
        <div className="hero-inner">
          <h1>Panel de Control - Guía Turístico</h1>
          <p>Gestiona tus paquetes turísticos, revisa reservas y administra tu negocio desde aquí.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
                <button className="menu-item" onClick={() => navigate("/home")}>
                  Vista Usuario
                </button>
                <button className="menu-item danger" onClick={handleLogout}>
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <main id="home-main" className="home-main">
        <StatusFilter 
          selectedStatus={selectedStatus}
          onStatusChange={handleStatusChange}
          loading={loading}
          statusCounts={statusCounts}
        />
        
        {loading ? (
          <div>Cargando tus paquetes...</div>
        ) : packages.length > 0 ? (
          <>
            <div className="packages-grid">
              {packages.map((paquete) => (
                <PaqueteGuiaCard 
                  key={paquete.id} 
                  paquete={paquete}
                  onEdit={(id) => navigate(`/paquete/${id}/edit`)}
                  onDelete={(id) => handleCancelRequest(id)}
                />
              ))}
            </div>
            
            {totalPages > 1 && (
              <Pagination 
                currentPage={currentPage + 1}
                totalPages={totalPages}
                onPageChange={(page) => handlePageChange(page - 1)}
              />
            )}
          </>
        ) : (
          <div>
            <p>No se encontraron paquetes para el filtro "{selectedStatus}".</p>
            <p>¡Crea tu primer paquete para comenzar a recibir reservas!</p>
          </div>
        )}
      </main>

      {/* Modal de Cancelación */}
      {showCancelModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
          }}>
            <h3 style={{ marginBottom: '16px', color: '#dc3545' }}>Solicitar Cancelación de Paquete</h3>
            <p style={{ marginBottom: '16px', color: '#666' }}>
              Por favor, indica el motivo por el cual deseas cancelar este paquete. Tu solicitud será revisada por un administrador.
            </p>
            
            <textarea
              value={cancelMotivo}
              onChange={(e) => setCancelMotivo(e.target.value)}
              placeholder="Escribe aquí el motivo de la cancelación..."
              disabled={cancelando}
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                resize: 'vertical',
                marginBottom: '16px'
              }}
            />
            
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={handleCancelModalClose}
                disabled={cancelando}
                style={{
                  padding: '8px 16px',
                  border: '1px solid #ddd',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  cursor: cancelando ? 'not-allowed' : 'pointer',
                  opacity: cancelando ? 0.5 : 1
                }}
              >
                Cancelar
              </button>
              <button
                onClick={cancelePaqueteByIdHandler}
                disabled={cancelando || !cancelMotivo.trim()}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  backgroundColor: cancelMotivo.trim() ? '#dc3545' : '#ccc',
                  color: 'white',
                  borderRadius: '4px',
                  cursor: (cancelando || !cancelMotivo.trim()) ? 'not-allowed' : 'pointer'
                }}
              >
                {cancelando ? 'Enviando...' : 'Enviar Solicitud'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
