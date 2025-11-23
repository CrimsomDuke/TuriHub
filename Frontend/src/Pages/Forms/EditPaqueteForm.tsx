import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Upload, ImageIcon } from "lucide-react";
import { getPaqueteById, addFotosToPackage, deleteFotosByIds } from "../../services/paquete";
import api from "../../services/api";
import "../../styles/Forms/createPaqueteForm.css";

interface Paquete {
  id: number;
  titulo: string;
  descripcion: string;
  precio: number;
  limitePersonas: number;
  fechaInicio: string;
  fechaFin: string;
  estadoNombre?: string;
  localizacion?: {
    id: number;
    nombre: string;
    ciudad: {
      id: number;
      nombre: string;
      pais: {
        id: number;
        nombre: string;
      };
    };
  };
  tipoTurismo?: string | {
    id: number;
    nombre: string;
  };
  fotos?: Array<{
    id: number;
    imagePath: string;
    paqueteId: number;
  }>;
}

export default function EditPaqueteForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [paquete, setPaquete] = useState<Paquete | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Photo management state
  const [uploading, setUploading] = useState(false);

  const loadPaquete = useCallback(async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const response = await getPaqueteById(parseInt(id));
      if (!response || (!response.success && !response.data && !response.titulo)) {
        throw new Error('Error al cargar el paquete');
      }
      
      // Handle both StandardResult format and direct data format
      const paqueteData = response.data || response;
      
      // Load photos for this package
      try {
        const photosResponse = await api.get(`/api/paquetes/${id}/fotos`);
        
        if (photosResponse.data && photosResponse.data.content) {
          paqueteData.fotos = photosResponse.data.content;
        } else {
          paqueteData.fotos = [];
        }
      } catch (photoError) {
        console.warn('Error loading photos:', photoError);
        paqueteData.fotos = [];
      }
      
      setPaquete(paqueteData);
    } catch (error) {
      console.error("Error loading paquete:", error);
      setErrorMsg(error instanceof Error ? error.message : "Error al cargar el paquete");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPaquete();
  }, [loadPaquete]);

  const handleFileSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) return;
    
    const confirmed = window.confirm(`¿Deseas agregar ${files.length} foto(s) al paquete? Se subirán inmediatamente.`);
    
    if (confirmed && paquete) {
      setUploading(true);
      try {
        await addFotosToPackage(paquete.id, files);
        // Reload package data to refresh photos
        await loadPaquete();
        setSuccessMsg(`${files.length} foto(s) agregada(s) exitosamente`);
        setTimeout(() => setSuccessMsg(null), 2000);
      } catch (error) {
        console.error('Error adding photos:', error);
        setErrorMsg('Error al agregar las fotos');
        setTimeout(() => setErrorMsg(null), 3000);
      } finally {
        setUploading(false);
      }
    }
    
    // Reset the input
    e.target.value = '';
  };



  const markPhotoForDeletion = async (fotoId: number) => {
    const confirmed = window.confirm('¿Estás seguro de que deseas eliminar esta foto? Esta acción no se puede deshacer.');
    
    if (confirmed) {
      setUploading(true);
      try {
        await deleteFotosByIds([fotoId]);
        // Reload package data to refresh photos
        await loadPaquete();
        setSuccessMsg('Foto eliminada exitosamente');
        setTimeout(() => setSuccessMsg(null), 2000);
      } catch (error) {
        console.error('Error deleting photo:', error);
        setErrorMsg('Error al eliminar la foto');
        setTimeout(() => setErrorMsg(null), 3000);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleBackToHome = () => {
    navigate("/guia/home");
  };



  if (loading) {
    return (
      <div className="create-paquete-wrapper">
        <div className="main-container">
          <div className="form-content">
            <div style={{ textAlign: 'center', padding: '40px' }}>
              Cargando paquete...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!paquete && !loading) {
    return (
      <div className="create-paquete-wrapper">
        <div className="main-container">
          <div className="form-content">
            <div className="alert alert-error">
              <p>Paquete no encontrado</p>
              <button 
                onClick={() => loadPaquete()} 
                style={{ marginTop: '10px' }}
                className="btn btn-secondary"
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`create-paquete-wrapper ${uploading ? "loading" : ""}`}>
      <div className="main-container">
        <div className="form-content">
          {/* Back button */}
          <div style={{ marginBottom: '16px' }}>
            <Link 
              to="/guia/home" 
              style={{ 
                textDecoration: 'none', 
                color: '#6b7280', 
                fontSize: '14px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '4px',
                transition: 'color 0.2s'
              }}
            >
              <ArrowLeft size={16} />
              Volver a mis paquetes
            </Link>
          </div>

          {/* Header */}
          <div className="form-header">
            <div className="form-badge" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
              E
            </div>
            <h2 className="form-title">Editar Paquete - Solo Fotos</h2>
          </div>

          {errorMsg && (
            <div className="alert alert-error">
              {errorMsg}
              <button 
                onClick={() => {
                  setErrorMsg(null);
                  loadPaquete();
                }} 
                style={{ marginLeft: '10px' }}
                className="btn btn-secondary"
              >
                Reintentar
              </button>
            </div>
          )}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <div className="edit-paquete-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            
            {/* Package Information (Read-only) */}
            <div className="package-info-card card-form">
              <h3 style={{ marginBottom: '20px', color: '#374151', borderBottom: '2px solid #e5e7eb', paddingBottom: '10px' }}>
                📋 Información del Paquete (Solo Lectura)
              </h3>
              
              <div className="form-group">
                <label className="form-label">Nombre</label>
                <input 
                  type="text" 
                  className="form-input readonly-field" 
                  value={paquete?.titulo || ''} 
                  disabled 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea 
                  className="form-input readonly-field" 
                  value={paquete?.descripcion || ''} 
                  disabled
                  readOnly
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-col">
                  <label className="form-label">Precio</label>
                  <input 
                    type="text" 
                    className="form-input readonly-field" 
                    value={`$${paquete?.precio || 0}`} 
                    disabled 
                    readOnly
                  />
                </div>
                <div className="form-col">
                  <label className="form-label">Fecha Inicio</label>
                  <input 
                    type="text" 
                    className="form-input readonly-field" 
                    value={paquete?.fechaInicio ? new Date(paquete.fechaInicio).toLocaleDateString() : ''} 
                    disabled 
                    readOnly
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-col">
                  <label className="form-label">Capacidad</label>
                  <input 
                    type="text" 
                    className="form-input readonly-field" 
                    value={`${paquete?.limitePersonas || 0} personas`} 
                    disabled 
                    readOnly
                  />
                </div>
                <div className="form-col">
                  <label className="form-label">Estado</label>
                  <input 
                    type="text" 
                    className="form-input readonly-field" 
                    value={paquete?.estadoNombre || 'N/A'} 
                    disabled 
                    readOnly
                  />
                </div>
              </div>

              {paquete?.localizacion && (
                <div className="form-group">
                  <label className="form-label">Ubicación</label>
                  <input 
                    type="text" 
                    className="form-input readonly-field" 
                    value={`${paquete.localizacion.nombre || ''} - ${paquete.localizacion.ciudad?.nombre || ''}, ${paquete.localizacion.ciudad?.pais?.nombre || ''}`} 
                    disabled 
                    readOnly
                  />
                </div>
              )}

              {paquete?.tipoTurismo && (
                <div className="form-group">
                  <label className="form-label">Tipo de Turismo</label>
                  <input 
                    type="text" 
                    className="form-input readonly-field" 
                    value={typeof paquete.tipoTurismo === 'string' ? paquete.tipoTurismo : (paquete.tipoTurismo?.nombre || '')} 
                    disabled 
                    readOnly
                  />
                </div>
              )}
            </div>

            {/* Photo Management (Editable) */}
            <div className="photo-management card-form">
              <h3 style={{ marginBottom: '20px', color: '#374151', borderBottom: '2px solid #10b981', paddingBottom: '10px' }}>
                📸 Gestión de Fotos (Editable)
              </h3>

              {/* Current Photos */}
              <div className="form-group">
                <label className="form-label">Fotos Actuales ({paquete?.fotos?.length || 0})</label>
                {paquete?.fotos && paquete.fotos.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' }}>
                    {paquete.fotos.map((foto) => (
                      <div 
                        key={foto.id} 
                        style={{ 
                          position: 'relative',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: '2px solid #e5e7eb',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <img 
                          src={foto.imagePath} 
                          alt="Foto del paquete"
                          style={{ width: '100%', height: '80px', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          onClick={() => markPhotoForDeletion(foto.id)}
                          disabled={uploading}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            cursor: uploading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            opacity: uploading ? 0.5 : 1
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                    <ImageIcon size={48} style={{ opacity: 0.5 }} />
                    <p>No hay fotos actuales</p>
                  </div>
                )}
              </div>

              {/* Add New Photos */}
              <div className="form-group">
                <label className="form-label">Agregar Nuevas Fotos</label>
                <div style={{ border: '2px dashed #10b981', borderRadius: '8px', padding: '20px', textAlign: 'center' }}>
                  <Upload size={32} style={{ color: '#10b981', marginBottom: '8px' }} />
                  <p style={{ margin: '0 0 12px 0', color: '#6b7280' }}>
                    Selecciona fotos para agregar al paquete (se subirán inmediatamente)
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelection}
                    disabled={uploading}
                    style={{ display: 'none' }}
                    id="photo-upload"
                  />
                  <label 
                    htmlFor="photo-upload"
                    className={`btn btn-secondary ${uploading ? 'disabled' : ''}`}
                    style={{ cursor: uploading ? 'not-allowed' : 'pointer', opacity: uploading ? 0.5 : 1 }}
                  >
                    {uploading ? 'Subiendo...' : 'Agregar Fotos'}
                  </label>
                </div>


              </div>

              {/* Action Buttons */}
              <div className="form-actions" style={{ gap: '12px' }}>
                <button
                  type="button"
                  onClick={handleBackToHome}
                  className="btn btn-primary"
                >
                  🏠 Volver al Inicio
                </button>
              </div>

              {uploading && (
                <div className="validation-message" style={{ background: '#dbeafe', borderColor: '#3b82f6' }}>
                  <AlertTriangle size={16} style={{ color: '#1d4ed8' }} />
                  <span style={{ color: '#1e40af' }}>
                    Procesando fotos...
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}