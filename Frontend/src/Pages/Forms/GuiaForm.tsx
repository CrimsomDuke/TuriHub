import React, { useState } from "react";
import { Form, Button, Alert, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../../styles/GuiaForm/guiaForm.css";

// Lista de códigos de países más comunes
const countryCodes = [
  { code: "+1", country: "Estados Unidos/Canadá", flag: "🇺🇸" },
  { code: "+52", country: "México", flag: "🇲🇽" },
  { code: "+57", country: "Colombia", flag: "🇨🇴" },
  { code: "+58", country: "Venezuela", flag: "🇻🇪" },
  { code: "+51", country: "Perú", flag: "🇵🇪" },
  { code: "+54", country: "Argentina", flag: "🇦🇷" },
  { code: "+56", country: "Chile", flag: "🇨🇱" },
  { code: "+55", country: "Brasil", flag: "🇧🇷" },
  { code: "+593", country: "Ecuador", flag: "🇪🇨" },
  { code: "+591", country: "Bolivia", flag: "🇧🇴" },
  { code: "+595", country: "Paraguay", flag: "🇵🇾" },
  { code: "+598", country: "Uruguay", flag: "🇺🇾" },
  { code: "+34", country: "España", flag: "🇪🇸" },
  { code: "+33", country: "Francia", flag: "🇫🇷" },
  { code: "+39", country: "Italia", flag: "🇮🇹" },
  { code: "+49", country: "Alemania", flag: "🇩🇪" },
];

export default function GuideForm() {
  const [descripcion, setDescripcion] = useState("");
  const [countryCode, setCountryCode] = useState("+57");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fotosCarnet, setFotosCarnet] = useState<FileList | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const navigate = useNavigate();

  const validate = (): string | null => {
    if (!descripcion.trim()) return "La descripción es obligatoria.";
    if (!phoneNumber.trim()) return "El número de teléfono es obligatorio.";
    if (!/^\d{7,15}$/.test(phoneNumber.trim()))
      return "El número de teléfono debe contener entre 7 y 15 dígitos.";

    if (!fotosCarnet || fotosCarnet.length === 0) {
      return "Adjunta las fotos del carnet.";
    }

    if (fotosCarnet.length !== 2) {
      return `Debes adjuntar exactamente 2 fotos del carnet. Actualmente tienes ${fotosCarnet.length}.`;
    }

    return null;
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    // Validar que solo se seleccionen 2 archivos
    if (files && files.length > 2) {
      setError("Solo puedes seleccionar máximo 2 archivos.");
      e.target.value = ""; // Limpiar la selección
      return;
    }

    setFotosCarnet(files);
    setError(null); // Limpiar errores previos
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const whatsappLink = `https://wa.me/${countryCode.replace(
        "+",
        ""
      )}${phoneNumber}`;

      const form = new FormData();
      form.append("descripcion", descripcion);
      form.append("linkContacto", whatsappLink);
      if (fotosCarnet) {
        Array.from(fotosCarnet).forEach((file) =>
          form.append("fotosCarnet", file)
        );
      }

      const token =
        "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJwcnVlYmEwMDEiLCJpYXQiOjE3NjI2NjE0MjcsImV4cCI6MTc2MjY2MVc4N30.2ZyqC8ny11YGZNHQQV7sg8NpvypsUXvmqf5RJfkk-_s";
      const res = await fetch("/api/guias", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: form,
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        const msg =
          (json && (json.errorMessage || json.error || json.message)) ||
          `Error ${res.status}: ${res.statusText}`;
        throw new Error(String(msg));
      }

      if (json && json.success === false) {
        throw new Error(json.errorMessage || "No se pudo crear el guía.");
      }

      setSuccess("Guía creado correctamente.");
      setTimeout(() => {
        navigate("/user/guia");
      }, 900);
    } catch (err: unknown) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Ocurrió un error inesperado."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="guia-form-wrapper">
      <div className="main-container">
        <div className="form-content">
          {/* Header bonito */}
          <div className="form-header">
            <div className="form-badge">G</div>
            <h3>Formulario de Registro como Guía</h3>
          </div>

          {error && (
            <Alert variant="danger" onClose={() => setError(null)} dismissible>
              {error}
            </Alert>
          )}

          {success && (
            <Alert
              variant="success"
              onClose={() => setSuccess(null)}
              dismissible
            >
              {success}
            </Alert>
          )}

          {/* Card estilizada */}
          <Form onSubmit={handleSubmit} className="card-form">
            <Form.Group className="mb-3" controlId="descripcion">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Cuenta brevemente tu experiencia como guía..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                required
                disabled={loading}
              />
              <Form.Text className="text-muted">
                Sugerencia: resalta tu experiencia, idiomas y zonas que conoces.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Número de WhatsApp</Form.Label>
              <Row className="phone-row">
                <Col xs={5} md={4} className="col-select">
                  <Form.Select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    disabled={loading}
                  >
                    {countryCodes.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.code} - {c.country}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col xs={7} md={8} className="col-number">
                  <Form.Control
                    type="tel"
                    placeholder="Número de teléfono"
                    value={phoneNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      setPhoneNumber(value);
                    }}
                    required
                    disabled={loading}
                  />
                </Col>
              </Row>

            </Form.Group>

            <Form.Group className="mb-3" controlId="fotosCarnet">
              <Form.Label>Fotos del carnet (exactamente 2)</Form.Label>
              <div className="file-field">
                <Form.Control
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFiles}
                  disabled={loading}
                />
                <Form.Text className="text-muted file-hint">
                  Adjunta exactamente 2 fotos: anverso y reverso del carnet
                  (JPG/PNG). Máx. 5MB c/u.
                </Form.Text>

                {/* Mostrar archivos seleccionados */}
                {fotosCarnet && fotosCarnet.length > 0 && (
                  <div className="selected-files">
                    {Array.from(fotosCarnet).map((file, index) => (
                      <div key={index} className="file-item">
                        📷 {file.name} ({(file.size / 1024 / 1024).toFixed(2)}{" "}
                        MB)
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Form.Group>

            <div className="actions d-flex justify-content-between align-items-center">
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? <>Enviando…</> : "Registrar Guía"}
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancelar
              </Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
