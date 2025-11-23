import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe } from '../../services/user';
import { solicitudService } from '../../services/adminService';
import type { SolicitudCancelacionPaqueteDTO } from '../../types/Admin';
import { API_BASE_URL } from '../../services/url';
import '../../styles/admin.css';

export default function AdminPanel() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [solicitudes, setSolicitudes] = useState<SolicitudCancelacionPaqueteDTO[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);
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

  useEffect(() => {

    const checkAdmin = async () => {
      try {
        const user = await getMe();
        
        if (!user.administrator) {
          navigate('/home');
          return;
        }
        
       
        loadSolicitudes();
      } catch (err) {
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    checkAdmin();
  }, [navigate]);

  const loadSolicitudes = async (pageNum: number = 0) => {
    setLoading(true);
    setError(null);
    try {
      const response = await solicitudService.getAllSolicitudes(pageNum, 10);
      if (response.success) {
        setSolicitudes(response.content);
        setPage(response.pageNumber);
        setTotalPages(response.totalPages);
      } else {
        setError(response.errorMessage || 'Error al cargar solicitudes');
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: number) => {
    if (!confirm('¿Estás seguro de aceptar esta solicitud de cancelación?')) return;
    
    setProcessingId(id);
    try {
      await solicitudService.acceptSolicitud(id);
      alert('Solicitud aceptada. El paquete ha sido cancelado.');
      loadSolicitudes(page);
    } catch (err: any) {
      alert(err.message || 'Error al aceptar solicitud');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm('¿Estás seguro de rechazar esta solicitud de cancelación?')) return;
    
    setProcessingId(id);
    try {
      await solicitudService.rejectSolicitud(id);
      alert('Solicitud rechazada.');
      loadSolicitudes(page);
    } catch (err: any) {
      alert(err.message || 'Error al rechazar solicitud');
    } finally {
      setProcessingId(null);
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'PENDIENTE':
        return '#f59e0b';
      case 'ACEPTADA':
        return '#10b981';
      case 'RECHAZADA':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '—';
      return date.toLocaleDateString('es', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return '—';
    }
  };

  if (loading && solicitudes.length === 0) {
    return (
      <div className="admin-panel">
        <div className="admin-loading">Cargando panel de administración...</div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <div>
          <h1>Panel de Administración</h1>
          <p>Gestión de solicitudes de cancelación de paquetes</p>
        </div>
        <button 
          className="admin-back-btn"
          onClick={() => navigate('/home')}
        >
          ← Volver al inicio
        </button>
      </div>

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

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {solicitudes.length === 0 ? (
        <div className="admin-empty">
          <div className="admin-empty-icon">📋</div>
          <h3>No hay solicitudes de cancelación</h3>
          <p>Cuando los guías soliciten cancelar paquetes, aparecerán aquí.</p>
        </div>
      ) : (
        <>
          <div className="solicitudes-grid">
            {solicitudes.map((solicitud) => {
              const paquete = solicitud.paquete;
              const guia = solicitud.guia;

              return (
                <div key={solicitud.id} className="solicitud-card">
                  <div className="solicitud-header">
                    <span 
                      className="solicitud-estado"
                      style={{ backgroundColor: getEstadoColor(solicitud.estado) }}
                    >
                      {solicitud.estado}
                    </span>
                  </div>

                  <div className="solicitud-paquete-info">
                    <div className="solicitud-paquete-details">
                      <h3>{paquete?.titulo || 'Paquete sin título'}</h3>
                      
                      {paquete?.descripcion && (
                        <p className="solicitud-descripcion">
                          {paquete.descripcion}
                        </p>
                      )}
                      
                      {paquete?.localizacion && (
                        <p className="solicitud-localizacion">
                          <strong>📍 Ubicación:</strong> {paquete.localizacion.nombre}
                        </p>
                      )}
                      
                      <p className="solicitud-guia">
                        <strong>Guía:</strong>{' '}
                        {guia?.user 
                          ? `${guia.user.firstName} ${guia.user.lastName}`
                          : 'Desconocido'}
                      </p>
                      <p className="solicitud-fechas">
                        <strong>Fechas:</strong> {formatDate(paquete?.fechaInicio)} - {formatDate(paquete?.fechaFin)}
                      </p>
                    </div>
                  </div>

                  <div className="solicitud-motivo">
                    <strong>Motivo de cancelación:</strong>
                    <p>{solicitud.motivo}</p>
                  </div>

                  {solicitud.estado === 'PENDIENTE' && (
                    <div className="solicitud-actions">
                      <button
                        className="solicitud-btn solicitud-btn-reject"
                        onClick={() => handleReject(solicitud.id)}
                        disabled={processingId === solicitud.id}
                      >
                        {processingId === solicitud.id ? '...' : '✕ Rechazar'}
                      </button>
                      <button
                        className="solicitud-btn solicitud-btn-accept"
                        onClick={() => handleAccept(solicitud.id)}
                        disabled={processingId === solicitud.id}
                      >
                        {processingId === solicitud.id ? '...' : '✓ Aceptar'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                onClick={() => loadSolicitudes(page - 1)}
                disabled={page === 0 || loading}
                className="pagination-btn"
              >
                ← Anterior
              </button>
              <span className="pagination-info">
                Página {page + 1} de {totalPages}
              </span>
              <button
                onClick={() => loadSolicitudes(page + 1)}
                disabled={page >= totalPages - 1 || loading}
                className="pagination-btn"
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
