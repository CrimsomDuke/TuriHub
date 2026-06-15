import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, resolveImageUrl } from '../../services/url';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { reiniciarTemporada } from '../../store/rankingSlice';
import { fetchCurrentUser } from '../../store/authSlice';
import { fetchSolicitudes, acceptSolicitud, rejectSolicitud } from '../../store/adminSlice';
import '../../styles/admin.css';

interface PaqueteSimple {
  id: number;
  titulo: string;
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAdmin, loading: authLoading } = useAppSelector((state) => state.auth);
  const { solicitudes, page, totalPages, loading, error, processingId } = useAppSelector(
    (state) => state.admin
  );
  const [reiniciandoTemporada, setReiniciandoTemporada] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formCode, setFormCode] = useState('');
  const [formNombre, setFormNombre] = useState('');

  const [paquetes, setPaquetes] = useState<PaqueteSimple[]>([]);
  const [imgPaqueteId, setImgPaqueteId] = useState<number | ''>('');
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [imgUploading, setImgUploading] = useState(false);
  const [imgMsg, setImgMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/login'); return; }
    if (!isAdmin) { navigate('/home'); return; }
    dispatch(fetchSolicitudes(0));
    fetch(`${API_BASE_URL}/api/paquetes/search?search=&page=0&pageSize=200`)
      .then((r) => r.json())
      .then((data) => {
        const lista: PaqueteSimple[] = (data?.content ?? []).map((p: { id: number; titulo: string }) => ({
          id: p.id,
          titulo: p.titulo,
        }));
        setPaquetes(lista);
      })
      .catch(() => {});
  }, [authLoading, user, isAdmin, dispatch, navigate]);

  const handleAccept = async (id: number) => {
    if (!confirm('¿Estás seguro de aceptar esta solicitud de cancelación?')) return;
    try {
      await dispatch(acceptSolicitud(id)).unwrap();
      alert('Solicitud aceptada. El paquete ha sido cancelado.');
      dispatch(fetchSolicitudes(page));
    } catch (err: any) {
      alert(err.message || 'Error al aceptar solicitud');
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm('¿Estás seguro de rechazar esta solicitud de cancelación?')) return;
    try {
      await dispatch(rejectSolicitud(id)).unwrap();
      alert('Solicitud rechazada.');
      dispatch(fetchSolicitudes(page));
    } catch (err: any) {
      alert(err.message || 'Error al rechazar solicitud');
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'PENDIENTE': return '#f59e0b';
      case 'ACEPTADA': return '#10b981';
      case 'RECHAZADA': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const handleReiniciarTemporada = async () => {
    if (!formCode.trim()) return;
    setReiniciandoTemporada(true);
    try {
      const nueva = await dispatch(reiniciarTemporada({ code: formCode.trim(), nombre: formNombre.trim() || undefined })).unwrap();
      setModalAbierto(false);
      setFormCode('');
      setFormNombre('');
      alert(`Temporada "${nueva.nombre}" creada. El ranking ha sido reiniciado.`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al reiniciar temporada');
    } finally {
      setReiniciandoTemporada(false);
    }
  };

  const handleUploadImage = async () => {
    if (!imgPaqueteId || !imgFile) return;
    setImgUploading(true);
    setImgMsg(null);
    try {
      const token = localStorage.getItem('token');
      const form = new FormData();
      form.append('paqueteId', String(imgPaqueteId));
      form.append('imagenes', imgFile);
      const res = await fetch(`${API_BASE_URL}/api/paquetes/fotos/add-list`, {
        method: 'PUT',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: form,
      });
      const json = await res.json();
      if (json.success) {
        setImgMsg({ ok: true, text: 'Imagen subida correctamente.' });
        setImgFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        setImgMsg({ ok: false, text: json.errorMessage || 'Error al subir imagen.' });
      }
    } catch {
      setImgMsg({ ok: false, text: 'Error de red al subir imagen.' });
    } finally {
      setImgUploading(false);
    }
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '—';
      return date.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch { return '—'; }
  };

  if (authLoading || (loading && solicitudes.length === 0)) {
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
        <button className="admin-back-btn" onClick={() => navigate('/home')}>
          ← Volver al inicio
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {/* Subir imágenes a paquetes */}
      <div
        style={{
          background: 'var(--bg-secondary, #f9fafb)',
          border: '1px solid var(--border-color, #e5e7eb)',
          borderRadius: 12,
          padding: 20,
          marginBottom: 32,
        }}
      >
        <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>🖼️ Imágenes de Paquetes</h2>
        <p style={{ margin: '0 0 16px', color: '#6b7280', fontSize: '0.9rem' }}>
          Selecciona un paquete y sube una imagen para asociarla.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}>
          <select
            className="reiniciar-modal-input"
            value={imgPaqueteId}
            onChange={(e) => { setImgPaqueteId(Number(e.target.value) || ''); setImgMsg(null); }}
          >
            <option value="">— Seleccionar paquete —</option>
            {paquetes.map((p) => (
              <option key={p.id} value={p.id}>{p.id}. {p.titulo}</option>
            ))}
          </select>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="reiniciar-modal-input"
            style={{ padding: '8px 12px' }}
            onChange={(e) => { setImgFile(e.target.files?.[0] ?? null); setImgMsg(null); }}
          />
          {imgMsg && (
            <div style={{ fontSize: '0.875rem', color: imgMsg.ok ? '#10b981' : '#ef4444', fontWeight: 500 }}>
              {imgMsg.text}
            </div>
          )}
          <button
            className="solicitud-btn solicitud-btn-accept"
            onClick={handleUploadImage}
            disabled={!imgPaqueteId || !imgFile || imgUploading}
            style={{ alignSelf: 'flex-start' }}
          >
            {imgUploading ? 'Subiendo...' : '↑ Subir imagen'}
          </button>
        </div>
      </div>

      <div
        className="admin-gamificacion-section"
        style={{
          background: 'var(--bg-secondary, #f9fafb)',
          border: '1px solid var(--border-color, #e5e7eb)',
          borderRadius: 12,
          padding: 20,
          marginBottom: 32,
        }}
      >
        <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>🏆 Gamificación — Temporadas</h2>
        <p style={{ margin: '0 0 16px', color: '#6b7280', fontSize: '0.9rem' }}>
          Cierra la temporada actual, otorga badges de podio al top 3 e inicia una nueva competencia.
          Los rankings históricos quedan disponibles en /ranking.
        </p>
        <button
          className="solicitud-btn solicitud-btn-accept"
          onClick={() => setModalAbierto(true)}
          disabled={reiniciandoTemporada}
        >
          {reiniciandoTemporada ? 'Reiniciando...' : '↻ Reiniciar ranking (nueva temporada)'}
        </button>
      </div>

      {modalAbierto && (
        <div className="reiniciar-modal-overlay" onClick={() => setModalAbierto(false)}>
          <div className="reiniciar-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Reiniciar Ranking</h3>
            <p className="reiniciar-modal-desc">
              Se cerrará la temporada actual y se abrirá una nueva. El historial queda disponible.
            </p>
            <label className="reiniciar-modal-label">
              Código de administrador *
              <input
                type="password"
                className="reiniciar-modal-input"
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                placeholder="Código admin"
                autoFocus
              />
            </label>
            <label className="reiniciar-modal-label">
              Nombre de la nueva temporada
              <input
                type="text"
                className="reiniciar-modal-input"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                placeholder="Ej: Temporada Julio 2026 (opcional)"
                onKeyDown={(e) => e.key === 'Enter' && handleReiniciarTemporada()}
              />
            </label>
            <div className="reiniciar-modal-actions">
              <button
                className="solicitud-btn solicitud-btn-reject"
                onClick={() => { setModalAbierto(false); setFormCode(''); setFormNombre(''); }}
                disabled={reiniciandoTemporada}
              >
                Cancelar
              </button>
              <button
                className="solicitud-btn solicitud-btn-accept"
                onClick={handleReiniciarTemporada}
                disabled={reiniciandoTemporada || !formCode.trim()}
              >
                {reiniciandoTemporada ? 'Reiniciando...' : 'Confirmar'}
              </button>
            </div>
          </div>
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
              const imageUrl = resolveImageUrl(paquete?.imageUrl) ?? '/placeholder.jpg';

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
                    <img
                      src={imageUrl}
                      alt={paquete?.titulo || 'Paquete'}
                      className="solicitud-paquete-img"
                      onError={(e) => ((e.target as HTMLImageElement).src = '/placeholder.jpg')}
                    />
                    <div className="solicitud-paquete-details">
                      <h3>{paquete?.titulo || 'Paquete sin título'}</h3>
                      <p className="solicitud-guia">
                        <strong>Guía:</strong>{' '}
                        {guia?.user ? `${guia.user.firstName} ${guia.user.lastName}` : 'Desconocido'}
                      </p>
                      <p className="solicitud-fechas">
                        {formatDate(paquete?.fechaInicio)} - {formatDate(paquete?.fechaFin)}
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

          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                onClick={() => dispatch(fetchSolicitudes(page - 1))}
                disabled={page === 0 || loading}
                className="pagination-btn"
              >
                ← Anterior
              </button>
              <span className="pagination-info">
                Página {page + 1} de {totalPages}
              </span>
              <button
                onClick={() => dispatch(fetchSolicitudes(page + 1))}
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
