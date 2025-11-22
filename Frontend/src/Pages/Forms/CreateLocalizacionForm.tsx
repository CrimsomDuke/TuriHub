import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, AlertTriangle, MapPin } from "lucide-react";
import { importLibrary } from "@googlemaps/js-api-loader"; // Usamos la API funcional
import { createLozalizacion } from "../../services/localizacion";
import { getCiudades } from "../../services/ciudad";
import "../../styles/Forms/createPaqueteForm.css";


interface Ciudad {
  id: number;
  nombre: string;
  paisId: number;
  pais: {
    id: number;
    nombre: string;
  };
}

interface FormState {
  nombre: string;
  latitud: string;
  longitud: string;
  ciudadId: string;
}

// Centro por defecto (Santa Cruz, Bolivia)
const DEFAULT_CENTER = { lat: -17.7833, lng: -63.1821 };

const initialFormState: FormState = {
  nombre: "",
  latitud: "",
  longitud: "",
  ciudadId: ""
};

export default function CreateLocalizacionForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Ciudad search
  const [ciudades, setCiudades] = useState<Ciudad[]>([]);
  const [loadingCiudades, setLoadingCiudades] = useState(false);
  const [ciudadSearch, setCiudadSearch] = useState("");
  const [showCiudades, setShowCiudades] = useState(false);

  // Google Maps Refs
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  // Load cities on component mount
  useEffect(() => {
    loadCiudades("");
  }, []);

  // Initialize Map usando la nueva API funcional importLibrary
  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current) return;

      try {
        // Cargar las librerías necesarias usando la API funcional
        // Nota: setOptions ya debería haberse llamado globalmente en PackageDetail o main, 
        // pero por seguridad podemos pasar la key aquí si no se ha hecho antes.
        // Sin embargo, importLibrary usará la configuración global si existe.
        
        // Importar Maps y Marker Libraries
        const [mapsLib, markerLib] = await Promise.all([
          importLibrary("maps") as Promise<google.maps.MapsLibrary>,
          importLibrary("marker") as Promise<google.maps.MarkerLibrary>
        ]);

        const { Map } = mapsLib;
        const { Marker } = markerLib;

        const mapOptions: google.maps.MapOptions = {
          center: DEFAULT_CENTER,
          zoom: 13,
          mapId: "DEMO_MAP_ID",
          streetViewControl: false,
          mapTypeControl: false,
          clickableIcons: true,
        };

        // Crear mapa
        const map = new Map(mapRef.current, mapOptions);
        mapInstanceRef.current = map;

        // Listener de clics para actualizar coordenadas
        map.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            
            // Actualizar estado del formulario
            updateField("latitud", lat.toFixed(6));
            updateField("longitud", lng.toFixed(6));
            
            // Mover el marcador
            updateMarker(lat, lng, map, Marker);
          }
        });

        // Si ya hay coordenadas (ej. al editar o re-renderizar), poner el marcador
        if (form.latitud && form.longitud) {
          const lat = parseFloat(form.latitud);
          const lng = parseFloat(form.longitud);
          if (!isNaN(lat) && !isNaN(lng)) {
            updateMarker(lat, lng, map, Marker);
            map.setCenter({ lat, lng });
          }
        }

      } catch (error) {
        console.error("Error loading Google Maps:", error);
        setErrorMsg("No se pudo cargar el mapa correctamente. Verifica tu API Key.");
      }
    };

    initMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  // Efecto para actualizar el marcador si el usuario escribe las coordenadas manualmente
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    
    const lat = parseFloat(form.latitud);
    const lng = parseFloat(form.longitud);

    if (!isNaN(lat) && !isNaN(lng)) {
      const position = { lat, lng };
      
      if (!mapInstanceRef.current.getBounds()?.contains(position)) {
        mapInstanceRef.current.panTo(position);
      }

      // Necesitamos la clase Marker, pero aquí solo tenemos la instancia.
      // Si el marcador ya existe, lo movemos. Si no, esperamos al click o reinicio.
      if (markerRef.current) {
        markerRef.current.setPosition(position);
      }
    }
  }, [form.latitud, form.longitud]);

  // Helper para crear o mover marcador
  const updateMarker = (lat: number, lng: number, map: google.maps.Map, MarkerClass: typeof google.maps.Marker) => {
    const position = { lat, lng };
    
    if (markerRef.current) {
      markerRef.current.setPosition(position);
    } else {
      markerRef.current = new MarkerClass({
        position,
        map,
        title: "Ubicación Seleccionada",
        animation: google.maps.Animation.DROP
      });
    }
  };

  const loadCiudades = async (search: string = "") => {
    setLoadingCiudades(true);
    try {
      const response = await getCiudades(search, 0, 50);
      if (response.success && response.content) {
        setCiudades(response.content);
      } else {
        setCiudades([]);
      }
    } catch (error) {
      console.error("Error loading ciudades:", error);
      setCiudades([]);
    } finally {
      setLoadingCiudades(false);
    }
  };

  const handleCiudadSearch = () => {
    loadCiudades(ciudadSearch);
  };

  const updateField = (k: keyof FormState, v: string) => {
    setForm((prev) => ({ ...prev, [k]: v }));
  };

  const isValid = () => {
    return (
      form.nombre.trim() &&
      form.latitud.toString().trim() &&
      form.longitud.toString().trim() &&
      form.ciudadId &&
      !isNaN(Number(form.latitud)) &&
      !isNaN(Number(form.longitud)) &&
      Number(form.latitud) >= -90 &&
      Number(form.latitud) <= 90 &&
      Number(form.longitud) >= -180 &&
      Number(form.longitud) <= 180
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid() || submitting) return;
    
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    
    try {
      const lat = parseFloat(form.latitud);
      const lng = parseFloat(form.longitud);
      
      await createLozalizacion(
        form.nombre.trim(),
        lat.toString(),
        lng.toString(),
        Number(form.ciudadId)
      );
      
      setSuccessMsg("Localización creada exitosamente.");
      
      setTimeout(() => {
        navigate("/guia/paquete", { replace: true });
      }, 1500);
    } catch (err: unknown) {
      console.error("Error creating localizacion:", err);
      const message = err instanceof Error ? err.message : "Error al crear localización";
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCiudad = ciudades.find(c => c.id === Number(form.ciudadId));

  return (
    <div className={`create-paquete-wrapper ${submitting ? "loading" : ""}`}>
      <div className="main-container">
        <div className="form-content">
          <div style={{ marginBottom: '16px' }}>
            <Link 
              to="/guia/paquete" 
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
              ← Volver al formulario de paquete
            </Link>
          </div>
          
          <div className="form-header">
            <div className="form-badge" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>L</div>
            <h2 className="form-title">Crear Nueva Localización</h2>
          </div>

          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="card-form">
            <div className="form-group">
              <label className="form-label required">Nombre de la Localización</label>
              <input
                type="text"
                className="form-input"
                value={form.nombre}
                onChange={(e) => updateField("nombre", e.target.value)}
                required
                placeholder="Ej: Parque Nacional Madidi"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Ciudad</label>
              <div style={{ position: "relative" }}>
                <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    value={ciudadSearch}
                    onChange={(e) => {
                      setCiudadSearch(e.target.value);
                      setShowCiudades(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCiudadSearch();
                      }
                    }}
                    placeholder="Buscar ciudad..."
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCiudadSearch}
                    disabled={loadingCiudades}
                    style={{ minWidth: "44px", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    <Search size={16} />
                  </button>
                </div>
                
                {loadingCiudades && <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>Cargando ciudades...</div>}
                
                {showCiudades && ciudades.length > 0 && (
                  <select
                    className="form-select"
                    value={form.ciudadId}
                    onChange={(e) => {
                      updateField("ciudadId", e.target.value);
                      setShowCiudades(false);
                    }}
                    size={Math.min(ciudades.length + 1, 8)}
                    style={{ marginBottom: "8px" }}
                  >
                    <option value="">Seleccionar ciudad...</option>
                    {ciudades.map((ciudad) => (
                      <option key={ciudad.id} value={ciudad.id}>
                        {ciudad.nombre} - {ciudad.pais.nombre}
                      </option>
                    ))}
                  </select>
                )}
                
                {selectedCiudad && (
                  <div style={{
                    padding: "8px 12px",
                    background: "#f0f9f5",
                    borderRadius: "6px",
                    border: "1px solid #10b981",
                    fontSize: "0.875rem",
                    color: "#059669"
                  }}>
                    ✓ Seleccionado: {selectedCiudad.nombre}, {selectedCiudad.pais.nombre}
                  </div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <MapPin size={16} style={{ display: "inline", marginRight: "8px" }} />
                Ubicación en el Mapa
              </label>
              <div 
                ref={mapRef}
                style={{ 
                  height: "350px", 
                  width: "100%", 
                  borderRadius: "12px", 
                  border: "2px solid var(--c-border)",
                  marginBottom: "12px",
                  background: "#f0f0f0" // Placeholder color while loading
                }}
              />
              <div className="text-muted">
                Haz clic en el mapa para seleccionar la ubicación exacta.
              </div>
            </div>

            <div className="form-group">
              <div className="form-row">
                <div className="form-col">
                  <label className="form-label required">Latitud</label>
                  <input
                    type="number"
                    className="form-input"
                    step="any"
                    min="-90"
                    max="90"
                    value={form.latitud}
                    onChange={(e) => updateField("latitud", e.target.value)}
                    required
                    placeholder="-17.7833"
                  />
                </div>
                <div className="form-col">
                  <label className="form-label required">Longitud</label>
                  <input
                    type="number"
                    className="form-input"
                    step="any"
                    min="-180"
                    max="180"
                    value={form.longitud}
                    onChange={(e) => updateField("longitud", e.target.value)}
                    required
                    placeholder="-63.1821"
                  />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isValid() || submitting}
                style={{
                  background: isValid() ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : undefined
                }}
              >
                {submitting ? "Creando..." : "📍 Crear Localización"}
              </button>
            </div>

            {!isValid() && (
              <div className="validation-message">
                <AlertTriangle size={16} style={{ display: "inline", marginRight: "8px" }} />
                Complete todos los campos requeridos y verifique las coordenadas.
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}