import React, { useState } from "react";
import { Form, Button, Alert, Row, Col } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { AxiosError } from "axios";
import "../../styles/GuiaForm/guiaForm.css";
import { createGuia } from "../../services/guia";
import { getMe } from "../../services/user";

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
  const [fotoAnverso, setFotoAnverso] = useState<File | null>(null);
  const [fotoReverso, setFotoReverso] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const navigate = useNavigate();

  const validate = (): string | null => {
    if (!descripcion.trim()) return "La descripción es obligatoria.";
    if (!phoneNumber.trim()) return "El número de teléfono es obligatorio.";
    if (!/^\d{7,15}$/.test(phoneNumber.trim()))
      return "El número de teléfono debe contener entre 7 y 15 dígitos.";

    if (!fotoAnverso) return "Adjunta la foto del anverso del carnet.";
    if (!fotoReverso) return "Adjunta la foto del reverso del carnet.";

    return null;
  };

  const handleAnversoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFotoAnverso(file);
    setError(null);
  };

  const handleReversoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFotoReverso(file);
    setError(null);
  };

  const getUserData = async (): Promise<string> => {
    try {
      console.log("🔍 Obteniendo datos del usuario...");
      const userData = await getMe();
      
      const userId = userData.id.toString();
      console.log("ID de usuario obtenido:", userId);
      
      return userId;
    } catch (error) {
      console.error("Error obteniendo datos del usuario:", error);
      throw new Error(
        "No se pudo obtener la información del usuario. Por favor, inicia sesión nuevamente."
      );
    }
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
      // Obtener datos del usuario
      const userId = await getUserData();

      const whatsappLink = `https://wa.me/${countryCode.replace(
        "+",
        ""
      )}${phoneNumber}`;

      const form = new FormData();
      form.append("userId", userId);
      form.append("descripcion", descripcion);
      form.append("linkContacto", whatsappLink);

      // Agregar las dos imágenes
      if (fotoAnverso) form.append("fotosCarnet", fotoAnverso);
      if (fotoReverso) form.append("fotosCarnet", fotoReverso);

      const result = await createGuia(form);

      // Verificar respuesta del backend
      if (result && result.success === false) {
        throw new Error(result.errorMessage || "No se pudo crear el guía.");
      }

      setSuccess("Guía creado correctamente.");
      setTimeout(() => {
        navigate("/guia/home");
      }, 900);
    } catch (err: unknown) {
      console.error(err);

      // Manejo de errores mejorado
      let errorMessage = "Ocurrió un error inesperado.";

      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (err instanceof AxiosError) {
        errorMessage =
          err.response?.data?.errorMessage ||
          err.response?.data?.message ||
          err.message ||
          errorMessage;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="guia-form-wrapper">
      <div className="main-container">
        <div className="form-content">
          {/* Back button */}
          <div style={{ marginBottom: '16px' }}>
            <Link to="/home" style={{ textDecoration: 'none', color: 'var(--c-text-secondary)', fontSize: '14px' }}>← Volver</Link>
          </div>
          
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

            <Form.Group className="mb-3">
              <Form.Label>Foto del Anverso del Carnet</Form.Label>
              <div className="file-field">
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleAnversoFile}
                  disabled={loading}
                />
                {fotoAnverso && (
                  <div className="file-preview">
                    ✅ {fotoAnverso.name} ({(fotoAnverso.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                )}
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Foto del Reverso del Carnet</Form.Label>
              <div className="file-field">
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleReversoFile}
                  disabled={loading}
                />
                {fotoReverso && (
                  <div className="file-preview">
                    ✅ {fotoReverso.name} ({(fotoReverso.size / 1024 / 1024).toFixed(2)} MB)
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
