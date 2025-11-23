import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Upload, MapPin, Image, AlertTriangle, Search } from "lucide-react";
import { createPaquete } from "../../services/paquete";
import { getMe } from "../../services/user";
import { searchLocalizaciones } from "../../services/localizacion";
import type { LocalizacionDTO, CiudadDTO, PaisDTO } from "../../types/Paquete";
import { useNavigate, Link } from "react-router-dom";
import { getTipoTurismos } from "../../services/tipoTurismo";
import "../../styles/Forms/createPaqueteForm.css";



// Localización: definimos un tipo para resultados de búsqueda (campos opcionales)
type LocalizacionResultItem = {
  id?: number;
  nombre?: string;
  latitud?: string;
  longitud?: string;
  ciudadId?: number | null;
  ciudad?: Partial<CiudadDTO> & { pais?: Partial<PaisDTO> };
};

const requiredFields: (keyof FormState)[] = [
  "titulo",
  "descripcion",
  "referencia",
  "fechaInicio",
  "fechaFin",
  "precio",
  "limitePersonas",
  "tipo_turismo_nombre",
];

interface FormState {
  titulo: string;
  descripcion: string;
  referencia: string;
  fechaInicio: string; // yyyy-mm-dd
  fechaFin: string; // yyyy-mm-dd
  precio: string; // keep as string for input
  limitePersonas: string; // string for input
  incluyeTransporte: boolean;
  incluyeComida: boolean;
  incluyeHospedaje: boolean;
  tipo_turismo_nombre: string;
}

const initialFormState: FormState = {
  titulo: "",
  descripcion: "",
  referencia: "",
  fechaInicio: "",
  fechaFin: "",
  precio: "",
  limitePersonas: "",
  incluyeTransporte: false,
  incluyeComida: false,
  incluyeHospedaje: false,
  tipo_turismo_nombre: "",
};

const CreatePaqueteForm: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialFormState);
  const [guiaId, setGuiaId] = useState<number | null>(null); // hidden
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [imagesPreviews, setImagesPreviews] = useState<string[]>([]);
  const [imageErrors, setImageErrors] = useState<string[]>([]);
  const [tipoTurismos, setTipoTurismos] = useState<Array<{ nombre: string }>>(
    []
  );
  const [loadingTipos, setLoadingTipos] = useState(false);

  // Image validation function
  const validateImageFile = (file: File): string | null => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      return `${file.name}: Tipo no permitido. Use JPEG, PNG o WebP.`;
    }

    if (file.size > maxSize) {
      return `${file.name}: Tamaño muy grande. Máximo 5MB.`;
    }

    return null;
  };

  // Localizacion search
  const [searchTerm, setSearchTerm] = useState("");
  const [searchingLoc, setSearchingLoc] = useState(false);
  const [locResults, setLocResults] = useState<LocalizacionResultItem[]>([]);
  const [selectedLocalizacion, setSelectedLocalizacion] =
    useState<LocalizacionDTO | null>(null);
  const locAbortRef = useRef<AbortController | null>(null);

  // Fetch user to get guiaId
  useEffect(() => {
    const tokenPreview = (localStorage.getItem("token") || "").slice(0, 12);
  
    let mounted = true;
    (async () => {
      setLoadingTipos(true);
      try {
       
        const me = await getMe();
        

        const tipos = await getTipoTurismos();
        

        if (!mounted) return;
        setGuiaId(me.id);

        const tiposArray = Array.isArray(tipos) ? tipos : [];
        setTipoTurismos(tiposArray);
        
      } catch (err) {
        if (mounted) {
          setTipoTurismos([]);
          setErrorMsg(
            "Error cargando tipos de turismo. Por favor recarga la página."
          );
        }
      } finally {
        if (mounted) setLoadingTipos(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Manual search function
  const handleSearchLocalizaciones = async () => {
    if (!searchTerm.trim()) {
      setLocResults([]);
      return;
    }
    setSearchingLoc(true);
    setErrorMsg(null);
    locAbortRef.current?.abort();
    const controller = new AbortController();
    locAbortRef.current = controller;
    try {
      const data = await searchLocalizaciones(searchTerm.trim(), 0, 8);
      console.log("Response data:", data);
      console.log("data.content:", data?.content);
      console.log("data.content length:", data?.content?.length);
      // Convertir los datos al formato esperado por setLocResults
      if (data && Array.isArray(data.content)) {
        const formattedData = data.content.map((item) => ({
          id: item.id ?? 0,
          nombre: item.nombre ?? "",
          latitud: item.latitud ?? "",
          longitud: item.longitud ?? "",
          ciudadId: item.ciudadId ?? null,
          ciudad: item.ciudad ? {
            id: item.ciudad.id ?? 0,
            nombre: item.ciudad.nombre ?? "",
            pais: item.ciudad.pais ? {
              id: item.ciudad.pais.id ?? 0,
              nombre: item.ciudad.pais.nombre ?? "",
            } : undefined,
          } : undefined,
        }));
        console.log("Response data:", data);
        console.log("Formatted data:", formattedData);
        setLocResults(formattedData);
      } else {
        console.error("Unexpected data format", data);
      }
    } catch (err) {
      console.error("Error buscando localizaciones:", err);
      setErrorMsg("Error buscando localizaciones. Intenta nuevamente.");
    } finally {
      setTimeout(() => setSearchingLoc(false), 500); // Persistir el estado por 500ms
    }
  };

  // Cleanup URLs when component unmounts
  useEffect(() => {
    return () => {
      imagesPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagesPreviews]);

  const updateField = (k: keyof FormState, v: string | boolean) => {
    setForm((prev) => ({ ...prev, [k]: v }));
  };

  const isValid = useMemo(() => {
    // Check required string fields not empty
    for (const f of requiredFields) {
      const val = form[f];
      if (typeof val === "string" && !val.trim()) return false;
    }
    if (!selectedLocalizacion?.id) return false;
    if (!guiaId) return false;
    // Price & limit numeric
    const precioNum = Number(form.precio);
    const limiteNum = Number(form.limitePersonas);
    if (!Number.isFinite(precioNum) || precioNum <= 0) return false;
    if (!Number.isFinite(limiteNum) || limiteNum <= 0) return false;
    if (!form.fechaInicio || !form.fechaFin) return false;

    // Date validations
    const today = new Date().toISOString().split("T")[0];
    if (form.fechaInicio < today) return false; // No fechas pasadas
    if (form.fechaFin < form.fechaInicio) return false; // Fecha fin debe ser posterior

    return true;
  }, [form, selectedLocalizacion, guiaId]);

  // Debug validity reasons
  useEffect(() => {
    const checks = {
      titulo: !!form.titulo.trim(),
      descripcion: !!form.descripcion.trim(),
      referencia: !!form.referencia.trim(),
      fechaInicio: !!form.fechaInicio,
      fechaFin: !!form.fechaFin,
      precioValido: Number(form.precio) > 0,
      limiteValido: Number(form.limitePersonas) > 0,
      tipoTurismo: !!form.tipo_turismo_nombre.trim(),
      localizacion: !!selectedLocalizacion?.id,
      guiaId: !!guiaId,
      fechasOrden:
        form.fechaInicio && form.fechaFin
          ? form.fechaInicio <= form.fechaFin
          : false,
    };
    // Use the checks object for debugging so linters don't report it as unused
    console.debug("CreatePaqueteForm checks:", checks);
  }, [form, selectedLocalizacion, guiaId, isValid]);

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    const newErrors: string[] = [];
    const validFiles: File[] = [];
    const newPreviews: string[] = [...imagesPreviews];

    // Verificar límite total
    const totalAfterAdd = images.length + files.length;
    if (totalAfterAdd > 4) {
      newErrors.push(
        `Solo puede subir hasta 4 imágenes. Actualmente tiene ${images.length}.`
      );
      setImageErrors(newErrors);
      return;
    }

    // Validar cada archivo
    files.forEach((file) => {
      // Verificar duplicados por nombre
      const isDuplicate = images.some(
        (existingFile) => existingFile.name === file.name
      );
      if (isDuplicate) {
        newErrors.push(`${file.name}: Archivo ya agregado.`);
        return;
      }

      // Validar tipo y tamaño
      const validationError = validateImageFile(file);
      if (validationError) {
        newErrors.push(validationError);
        return;
      }

      // Archivo válido
      validFiles.push(file);
      newPreviews.push(URL.createObjectURL(file));
    });

    // Actualizar estados
    setImages((prev) => [...prev, ...validFiles]);
    setImagesPreviews(newPreviews);
    setImageErrors(newErrors);

    // Limpiar el input
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    // Revocar URL del preview para liberar memoria
    URL.revokeObjectURL(imagesPreviews[index]);

    // Actualizar estados
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagesPreviews((prev) => prev.filter((_, i) => i !== index));

    // Limpiar errores si ya no hay imágenes
    if (images.length === 1) {
      setImageErrors([]);
    }
  };

  const navigateToCreateLocalizacion = () => {
    navigate("/localizacion");
  }

  const handleSelectLocalizacion = (loc: LocalizacionResultItem) => {
    const casted = loc as unknown as LocalizacionDTO;
    setSelectedLocalizacion(casted);
    setSearchTerm((casted?.nombre as string) || "");
    setLocResults([]); // collapse list
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const fd = new FormData();
      fd.append("titulo", form.titulo);
      fd.append("descripcion", form.descripcion);
      fd.append("referencia", form.referencia);
      // Backend expects LocalDateTime; if only date given add midnight time
      const fechaInicioValue = form.fechaInicio.includes("T")
        ? form.fechaInicio
        : `${form.fechaInicio}T00:00:00`;
      const fechaFinValue = form.fechaFin.includes("T")
        ? form.fechaFin
        : `${form.fechaFin}T00:00:00`;
      fd.append("fechaInicio", fechaInicioValue);
      fd.append("fechaFin", fechaFinValue);
      fd.append("precio", String(Number(form.precio)));
      fd.append("limitePersonas", String(Number(form.limitePersonas)));
      fd.append("incluyeTransporte", String(form.incluyeTransporte));
      fd.append("incluyeComida", String(form.incluyeComida));
      fd.append("incluyeHospedaje", String(form.incluyeHospedaje));
      // Map to backend field name tipoTurismoNombre (camelCase expected by backend)
      fd.append("tipoTurismoNombre", form.tipo_turismo_nombre);
      if (guiaId) fd.append("guiaId", String(guiaId));
      if (selectedLocalizacion?.id)
        fd.append("localizacionId", String(selectedLocalizacion.id));
      images.forEach((img) => fd.append("imagenes", img));

      // Debug: log a safe, readable view of the payload
      const debugPayload: Record<string, unknown> = {};
      fd.forEach((value, key) => {
        if (value instanceof File) {
          if (!debugPayload[key]) debugPayload[key] = [];
          (debugPayload[key] as Array<unknown>).push({
            name: value.name,
            size: value.size,
            type: value.type,
          });
        } else {
          debugPayload[key] = value;
        }
      });
      await createPaquete(fd);
      setSuccessMsg("Paquete creado exitosamente.");
      // Optionally navigate after short delay
      setTimeout(() => navigate("/guia/home", { replace: true }), 1200);
    } catch (err: unknown) {

      const message =
        err instanceof Error ? err.message : "Error al crear paquete";
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`create-paquete-wrapper ${submitting ? "loading" : ""}`}>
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
              ← Volver
            </Link>
          </div>
          
          {/* Header del formulario */}
          <div className="form-header">
            <div className="form-badge">P</div>
            <h2 className="form-title">Crear Nuevo Paquete</h2>
          </div>

          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
          {successMsg && (
            <div className="alert alert-success">{successMsg}</div>
          )}

          <form onSubmit={handleSubmit} className="card-form">
            <div className="form-group">
              <label className="form-label required">Título</label>
              <input
                type="text"
                className="form-input"
                value={form.titulo}
                onChange={(e) => updateField("titulo", e.target.value)}
                required
                placeholder="Nombre del paquete turístico"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Descripción</label>
              <textarea
                className="form-textarea"
                value={form.descripcion}
                onChange={(e) => updateField("descripcion", e.target.value)}
                required
                rows={4}
                placeholder="Describe tu paquete turístico..."
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Referencia</label>
              <input
                type="text"
                className="form-input"
                value={form.referencia}
                onChange={(e) => updateField("referencia", e.target.value)}
                required
                placeholder="Código de referencia único"
              />
            </div>
            <div className="form-group">
              <div className="form-row">
                <div className="form-col">
                  <label className="form-label required">Fecha Inicio</label>
                  <div className="date-input-wrapper">
                    <input
                      type="date"
                      className="form-input date-input"
                      value={form.fechaInicio}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) =>
                        updateField("fechaInicio", e.target.value)
                      }
                      required
                    />
                    <Calendar className="date-icon" size={16} />
                  </div>
                </div>
                <div className="form-col">
                  <label className="form-label required">Fecha Fin</label>
                  <div className="date-input-wrapper">
                    <input
                      type="date"
                      className="form-input date-input"
                      value={form.fechaFin}
                      min={
                        form.fechaInicio ||
                        new Date().toISOString().split("T")[0]
                      }
                      onChange={(e) => updateField("fechaFin", e.target.value)}
                      required
                    />
                    <Calendar className="date-icon" size={16} />
                  </div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <div className="form-row">
                <div className="form-col">
                  <label className="form-label required">Precio</label>
                  <input
                    type="number"
                    className="form-input"
                    min={1}
                    value={form.precio}
                    onChange={(e) => updateField("precio", e.target.value)}
                    required
                    placeholder="0.00"
                  />
                </div>
                <div className="form-col">
                  <label className="form-label required">
                    Límite de Personas
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    min={1}
                    value={form.limitePersonas}
                    onChange={(e) =>
                      updateField("limitePersonas", e.target.value)
                    }
                    required
                    placeholder="Máximo de personas"
                  />
                </div>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label required">Tipo de Turismo</label>
              <select
                className="form-select"
                value={form.tipo_turismo_nombre}
                onChange={(e) =>
                  updateField("tipo_turismo_nombre", e.target.value)
                }
                required
                disabled={loadingTipos}
              >
                <option value="">
                  {loadingTipos
                    ? "Cargando tipos de turismo..."
                    : tipoTurismos.length === 0
                    ? "No hay tipos de turismo disponibles"
                    : "Seleccione un tipo de turismo"}
                </option>
                {tipoTurismos.map((tipo, index) => (
                  <option key={index} value={tipo.nombre}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
              {!loadingTipos && tipoTurismos.length === 0 && (
                <div
                  className="text-muted"
                  style={{ color: "var(--c-error)", marginTop: "0.5rem" }}
                >
                  <AlertTriangle
                    size={16}
                    style={{ display: "inline", marginRight: "8px" }}
                  />
                  No se pudieron cargar los tipos de turismo. Verifica tu
                  conexión.
                </div>
              )}
            </div>

            <div className="form-group">
              <fieldset className="form-fieldset">
                <legend className="form-legend">Incluye</legend>
                <div className="checkbox-group">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={form.incluyeTransporte}
                      onChange={(e) =>
                        updateField("incluyeTransporte", e.target.checked)
                      }
                    />
                    Transporte
                  </label>
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={form.incluyeComida}
                      onChange={(e) =>
                        updateField("incluyeComida", e.target.checked)
                      }
                    />
                    Comida
                  </label>
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={form.incluyeHospedaje}
                      onChange={(e) =>
                        updateField("incluyeHospedaje", e.target.checked)
                      }
                    />
                    Hospedaje
                  </label>
                </div>
              </fieldset>
            </div>
            <div className="form-group">
              <label className="form-label required">
                <MapPin
                  size={16}
                  style={{ display: "inline", marginRight: "8px" }}
                />
                Buscar Localización
              </label>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <input
                  type="text"
                  className="form-input location-search-input"
                  style={{ 
                    width: "100%"
                  }}
                  value={searchTerm}
                  placeholder="Buscar localización (ej: Plaza de Armas, Cusco)"
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setSelectedLocalizacion(null);
                    setLocResults([]); // Clear results when typing
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchLocalizaciones();
                    }
                  }}
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSearchLocalizaciones}
                  disabled={!searchTerm.trim() || searchingLoc}
                  style={{ 
                    width: "100%",
                    minHeight: "48px", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center",
                    fontSize: "1rem",
                    padding: "12px",
                    fontWeight: "600",
                    gap: "8px"
                  }}
                >
                  <Search size={18} />
                  {searchingLoc ? "Buscando..." : "Buscar Localización"}
                </button>
              </div>
              {searchingLoc && (
                <div style={{ 
                  fontSize: "1rem", 
                  color: "#4facfe", 
                  padding: "12px 16px",
                  background: "#f8f9fa",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  margin: "8px 0",
                  textAlign: "center"
                }}>
                  🔍 Buscando localizaciones...
                </div>
              )}
              {/* Debug: Mostrar siempre el estado de locResults */}
              <div style={{ 
                fontSize: "0.8rem", 
                color: "#666", 
                marginTop: "8px",
                padding: "4px 8px",
                background: "#f0f0f0",
                borderRadius: "4px"
              }}>
                Debug: locResults.length = {locResults.length}
              </div>
              
              {locResults.length > 0 && (
                <div style={{
                  margin: "8px 0 16px 0",
                  background: "#fff",
                  border: "3px solid #4facfe",
                  borderRadius: 12,
                  boxShadow: "0 8px 25px rgba(79, 172, 254, 0.3)",
                  overflow: "hidden"
                }}>
                  <div style={{
                    background: "linear-gradient(90deg, #4facfe, #00f2fe)",
                    color: "#fff",
                    padding: "8px 16px",
                    fontSize: "0.9rem",
                    fontWeight: "600"
                  }}>
                    📍 Resultados encontrados ({locResults.length})
                  </div>
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      maxHeight: 250,
                      overflowY: "auto",
                      background: "#fff"
                    }}
                  >
                  {locResults.map((loc) => (
                    <li
                      key={loc.id}
                      style={{
                        padding: "12px 16px",
                        cursor: "pointer",
                        borderBottom: "1px solid #f0f0f0",
                        transition: "all 0.2s ease",
                        fontSize: "1rem"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#f8f9fa";
                        e.currentTarget.style.borderLeft = "4px solid #4facfe";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#fff";
                        e.currentTarget.style.borderLeft = "none";
                      }}
                      onClick={() => handleSelectLocalizacion(loc)}
                    >
                      <strong style={{ color: "#2d3748", fontSize: "1.05rem" }}>{loc.nombre}</strong>{" "}
                      {loc.ciudad?.nombre && (
                        <span style={{ fontSize: "0.9rem", color: "#666", display: "block", marginTop: "4px" }}>
                          📍 {loc.ciudad.nombre}
                          {loc.ciudad.pais?.nombre
                            ? `, ${loc.ciudad.pais.nombre}`
                            : ""}
                        </span>
                      )}
                    </li>
                  ))}
                  </ul>
                </div>
              )}
              {selectedLocalizacion && (
                <div
                  style={{
                    marginTop: "0.5rem",
                    fontSize: "0.85rem",
                    color: "#0a5",
                    padding: "8px 12px",
                    background: "#f0f9f5",
                    borderRadius: "6px",
                    border: "1px solid #0a5"
                  }}
                >
                  ✓ Seleccionado: {selectedLocalizacion.nombre}
                </div>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Vista de Mapa</label>
              <div className="map-container">
                {!selectedLocalizacion?.latitud ||
                !selectedLocalizacion?.longitud ? (
                  <div className="map-placeholder">
                    Seleccione una localización con coordenadas para vista de
                    mapa
                  </div>
                ) : (
                  <iframe
                    title="mapPreview"
                    className="map-iframe"
                    loading="lazy"
                    src={`https://www.google.com/maps?q=${selectedLocalizacion.latitud},${selectedLocalizacion.longitud}&z=14&output=embed`}
                  />
                )}
              </div>

              <button 
              type="button" 
              className="btn btn-primary btn-sm"
              onClick={navigateToCreateLocalizacion}
              >
                Agregar Nueva Localización
              </button>
              
            </div>

            <div className="form-group">
              <label className="form-label">
                <Upload
                  size={16}
                  style={{ display: "inline", marginRight: "8px" }}
                />
                Imágenes del Paquete
              </label>
              <div className="images-container">
                <input
                  type="file"
                  className="images-input"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImagesChange}
                  disabled={images.length >= 4}
                />

                {/* Contador */}
                <div className="images-counter">
                  {images.length}/4 imágenes cargadas
                  {images.length >= 4 && (
                    <span className="limit-reached">(Límite alcanzado)</span>
                  )}
                </div>

                {/* Errores */}
                {imageErrors.length > 0 && (
                  <div className="images-errors">
                    {imageErrors.map((error, index) => (
                      <div key={index}>{error}</div>
                    ))}
                  </div>
                )}

                {/* Lista simple de archivos */}
                {images.length > 0 && (
                  <div className="files-simple-list">
                    {images.map((file, index) => (
                      <div key={index} className="file-simple-item">
                        <Image
                          size={16}
                          style={{ display: "inline", marginRight: "8px" }}
                        />
                        <span className="file-simple-name">{file.name}</span>
                        <button
                          type="button"
                          className="file-simple-remove"
                          onClick={() => removeImage(index)}
                          title={`Eliminar ${file.name}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="text-muted">
                Sube hasta 4 imágenes en formato JPEG, PNG o WebP (máx. 5MB cada
                una)
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isValid || submitting}
              >
                {submitting ? "Creando..." : "✨ Crear Paquete"}
              </button>
            </div>

            {!isValid && (
              <div className="validation-message">
                {(() => {
                  const today = new Date().toISOString().split("T")[0];
                  if (form.fechaInicio && form.fechaInicio < today) {
                    return (
                      <>
                        <AlertTriangle
                          size={16}
                          style={{ display: "inline", marginRight: "8px" }}
                        />
                        La fecha de inicio no puede ser anterior a hoy.
                      </>
                    );
                  }
                  if (
                    form.fechaFin &&
                    form.fechaInicio &&
                    form.fechaFin < form.fechaInicio
                  ) {
                    return (
                      <>
                        <AlertTriangle
                          size={16}
                          style={{ display: "inline", marginRight: "8px" }}
                        />
                        La fecha de fin debe ser posterior a la fecha de inicio.
                      </>
                    );
                  }
                  return (
                    <>
                      <AlertTriangle
                        size={16}
                        style={{ display: "inline", marginRight: "8px" }}
                      />
                      Complete los campos obligatorios y seleccione una
                      localización válida.
                    </>
                  );
                })()}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePaqueteForm;
