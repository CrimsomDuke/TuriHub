import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPaquete } from "../../services/paquete";
import { getMe } from "../../services/user";
import { searchLocalizaciones } from "../../services/localizacion";
import type { LocalizacionDTO, CiudadDTO, PaisDTO } from "../../types/Paquete";
import { useNavigate } from "react-router-dom";
import { getTipoTurismos } from "../../services/tipoTurismo";

// Simple debounce hook
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const h = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(h);
  }, [value, delayMs]);
  return debounced;
}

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
  const [tipoTurismos, setTipoTurismos] = useState<Array<{ nombre: string }>>(
    []
  );
  const [loadingTipos, setLoadingTipos] = useState(false);

  // Localizacion search
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 400);
  const [searchingLoc, setSearchingLoc] = useState(false);
  const [locResults, setLocResults] = useState<LocalizacionResultItem[]>([]);
  const [selectedLocalizacion, setSelectedLocalizacion] =
    useState<LocalizacionDTO | null>(null);
  const locAbortRef = useRef<AbortController | null>(null);

  // Fetch user to get guiaId
  useEffect(() => {
    const tokenPreview = (localStorage.getItem("token") || "").slice(0, 12);
    console.log(
      "[CreatePaqueteForm] token present?",
      !!localStorage.getItem("token"),
      "preview:",
      tokenPreview ? tokenPreview + "..." : "none"
    );
    let mounted = true;
    (async () => {
      setLoadingTipos(true);
      try {
        const me = await getMe();
        const tipos = await getTipoTurismos();
        if (!mounted) return;
        setGuiaId(me.id)
        const tiposArray = Array.isArray(tipos) ? tipos : [];
        setTipoTurismos(tiposArray);
        console.log(
          "[CreatePaqueteForm] Loaded tipo turismos:",
          tiposArray.length,
          "items:",
          tiposArray
        );
      } catch (err) {
        console.error("[CreatePaqueteForm] Error loading tipo turismos", err);
        if (mounted) setTipoTurismos([]);
      } finally {
        if (mounted) setLoadingTipos(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Localizacion search effect
  useEffect(() => {
    if (!debouncedSearchTerm) {
      setLocResults([]);
      return;
    }
    setSearchingLoc(true);
    setErrorMsg(null);
    locAbortRef.current?.abort();
    const controller = new AbortController();
    locAbortRef.current = controller;
    (async () => {
      try {
        const data = await searchLocalizaciones(debouncedSearchTerm, 0, 8);
        if (controller.signal.aborted) return;
        if (data?.success === false) {
          console.warn(
            "[CreatePaqueteForm] búsqueda sin éxito:",
            data.errorMessage
          );
          setLocResults([]);
          return;
        }
        setLocResults(data.content || []);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(
          "[CreatePaqueteForm] Error searching localizaciones",
          err
        );
      } finally {
        if (!controller.signal.aborted) setSearchingLoc(false);
      }
    })();
  }, [debouncedSearchTerm]);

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
    if (form.fechaInicio > form.fechaFin) return false;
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
    console.log(
      "[CreatePaqueteForm] valid checks",
      checks,
      "isValid=",
      isValid
    );
  }, [form, selectedLocalizacion, guiaId, isValid]);

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setImages(files);
  };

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
      console.log("[CreatePaqueteForm] Enviando payload", debugPayload);

      console.log("[CreatePaqueteForm] Submitting paquete");
      await createPaquete(fd);
      setSuccessMsg("Paquete creado exitosamente.");
      // Optionally navigate after short delay
      setTimeout(() => navigate("/guia"), 1200);
    } catch (err: unknown) {
      console.error("[CreatePaqueteForm] Error creating paquete", err);
      const message =
        err instanceof Error ? err.message : "Error al crear paquete";
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  const mapPreview = useMemo(() => {
    if (!selectedLocalizacion?.latitud || !selectedLocalizacion?.longitud) {
      return (
        <div
          style={{
            padding: "0.75rem",
            background: "#f5f5f5",
            border: "1px solid #ddd",
            borderRadius: 4,
          }}
        >
          Seleccione una localización con coordenadas para vista de mapa.
        </div>
      );
    }
    const lat = selectedLocalizacion.latitud;
    const lng = selectedLocalizacion.longitud;
    const src = `https://www.google.com/maps?q=${lat},${lng}&z=14&output=embed`;
    return (
      <iframe
        title="mapPreview"
        style={{ width: "100%", height: 250, border: 0, borderRadius: 4 }}
        loading="lazy"
        src={src}
      />
    );
  }, [selectedLocalizacion]);

  return (
    <div style={{ maxWidth: 900, margin: "1.5rem auto", padding: "1rem" }}>
      <h2>Crear Paquete</h2>
      {errorMsg && (
        <div style={{ color: "#b30000", marginBottom: "0.75rem" }}>
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div style={{ color: "#0a7d04", marginBottom: "0.75rem" }}>
          {successMsg}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
        <div>
          <label>Título *</label>
          <input
            type="text"
            value={form.titulo}
            onChange={(e) => updateField("titulo", e.target.value)}
            required
          />
        </div>
        <div>
          <label>Descripción *</label>
          <textarea
            value={form.descripcion}
            onChange={(e) => updateField("descripcion", e.target.value)}
            required
            rows={4}
          />
        </div>
        <div>
          <label>Referencia *</label>
          <input
            type="text"
            value={form.referencia}
            onChange={(e) => updateField("referencia", e.target.value)}
            required
          />
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <div style={{ flex: 1 }}>
            <label>Fecha Inicio *</label>
            <input
              type="date"
              value={form.fechaInicio}
              onChange={(e) => updateField("fechaInicio", e.target.value)}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Fecha Fin *</label>
            <input
              type="date"
              value={form.fechaFin}
              onChange={(e) => updateField("fechaFin", e.target.value)}
              required
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <div style={{ flex: 1 }}>
            <label>Precio (num) *</label>
            <input
              type="number"
              min={1}
              value={form.precio}
              onChange={(e) => updateField("precio", e.target.value)}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label>Límite Personas *</label>
            <input
              type="number"
              min={1}
              value={form.limitePersonas}
              onChange={(e) => updateField("limitePersonas", e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label>Tipo de Turismo *</label>
          <select
            value={form.tipo_turismo_nombre}
            onChange={(e) => updateField("tipo_turismo_nombre", e.target.value)}
            required
            disabled={loadingTipos}
            style={{ padding: "0.5rem", fontSize: "1rem", width: "100%" }}
          >
            <option value="">
              {loadingTipos
                ? "Cargando tipos de turismo..."
                : "Seleccione un tipo de turismo"}
            </option>
            {tipoTurismos.map((tipo, index) => (
              <option key={index} value={tipo.nombre}>
                {tipo.nombre}
              </option>
            ))}
          </select>
        </div>
        <fieldset
          style={{
            border: "1px solid #ddd",
            padding: "0.75rem",
            borderRadius: 4,
          }}
        >
          <legend style={{ padding: "0 0.5rem" }}>Incluye</legend>
          <label style={{ marginRight: "1rem" }}>
            <input
              type="checkbox"
              checked={form.incluyeTransporte}
              onChange={(e) =>
                updateField("incluyeTransporte", e.target.checked)
              }
            />{" "}
            Transporte
          </label>
          <label style={{ marginRight: "1rem" }}>
            <input
              type="checkbox"
              checked={form.incluyeComida}
              onChange={(e) => updateField("incluyeComida", e.target.checked)}
            />{" "}
            Comida
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.incluyeHospedaje}
              onChange={(e) =>
                updateField("incluyeHospedaje", e.target.checked)
              }
            />{" "}
            Hospedaje
          </label>
        </fieldset>
        <div style={{ position: "relative" }}>
          <label>Buscar Localización *</label>
          <input
            type="text"
            value={searchTerm}
            placeholder="Nombre de localización"
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedLocalizacion(null);
            }}
            autoComplete="off"
          />
          {searchingLoc && (
            <div style={{ fontSize: "0.8rem" }}>Buscando...</div>
          )}
          {locResults.length > 0 && (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: "0.25rem 0",
                border: "1px solid #ccc",
                borderRadius: 4,
                maxHeight: 160,
                overflowY: "auto",
                background: "#fff",
                position: "absolute",
                width: "100%",
                zIndex: 10,
              }}
            >
              {locResults.map((loc) => (
                <li
                  key={loc.id}
                  style={{
                    padding: "0.4rem 0.6rem",
                    cursor: "pointer",
                    borderBottom: "1px solid #eee",
                  }}
                  onClick={() => handleSelectLocalizacion(loc)}
                >
                  <strong>{loc.nombre}</strong>{" "}
                  {loc.ciudad?.nombre && (
                    <span style={{ fontSize: "0.75rem", color: "#555" }}>
                      ({loc.ciudad.nombre}
                      {loc.ciudad.pais?.nombre
                        ? `, ${loc.ciudad.pais.nombre}`
                        : ""}
                      )
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {selectedLocalizacion && (
            <div
              style={{
                marginTop: "0.25rem",
                fontSize: "0.85rem",
                color: "#0a5",
              }}
            >
              Seleccionado: {selectedLocalizacion.nombre}
            </div>
          )}
        </div>
        <div>
          <label>Imágenes</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImagesChange}
          />
          {images.length > 0 && (
            <div style={{ fontSize: "0.75rem", color: "#555" }}>
              {images.length} archivo(s) listos.
            </div>
          )}
        </div>
        <div>
          <label>Vista de Mapa</label>
          {mapPreview}
        </div>
        <button
          type="submit"
          disabled={!isValid || submitting}
          style={{ padding: "0.6rem 1rem" }}
        >
          {submitting ? "Creando..." : "Crear Paquete"}
        </button>
        {!isValid && (
          <div style={{ fontSize: "0.75rem", color: "#b36" }}>
            Complete los campos obligatorios y seleccione una localización
            válida.
          </div>
        )}
      </form>
      <div style={{ marginTop: "1rem", fontSize: "0.7rem", color: "#666" }}>
        El campo guiaId se envía automáticamente y no se muestra en el
        formulario.
      </div>
    </div>
  );
};

export default CreatePaqueteForm;
