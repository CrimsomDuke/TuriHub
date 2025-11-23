import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PaqueteGuiaCard from "../../components/Guia/PaqueteGuiaCard";
import StatusFilter from "../../components/StatusFilter";
import Pagination from "../../components/Pagination";
import { cancelePaqueteById } from '../../services/paquete';
import { useGuiaPackages } from "../../hooks/useGuiaPackagesImproved";
import { API_BASE_URL } from "../../services/url";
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

  const cancelePaqueteByIdHandler = async (paqueteId: number) => {
      try {

          await cancelePaqueteById(paqueteId);
          
          // Refrescar la lista de paquetes
          refresh();
          
      } catch (error) {
          alert('Error al cancelar el paquete. Inténtalo de nuevo.');
      }
  }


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
      {backendStatus === 'online' && (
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
                  onDelete={(id) => cancelePaqueteByIdHandler(id)}
                  onToggleStatus={(id, status) => {
                    console.log('Cambiar estado del paquete:', id, status);
                  }}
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
    </div>
  );
}
