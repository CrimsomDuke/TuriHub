
import { Navbar, Nav } from "react-bootstrap";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import CircularGallery from "../components/CircularGallery";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../services/url";
import { Alert } from "react-bootstrap";

export default function Register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const navigate = useNavigate();

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setLoading(true);
  setError(null);

  try {
    const res = await fetch(API_BASE_URL + "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        username,
        password,
        phoneNumber,
      }),
    });

    const text = await res.text();
    let data: unknown;
    try { data = JSON.parse(text); } catch { data = text; }

    const getStringProp = (obj: unknown, ...keys: string[]): string | undefined => {
      if (obj && typeof obj === "object") {
        for (const k of keys) {
          const val = (obj as Record<string, unknown>)[k];
          if (typeof val === "string") return val;
        }
      }
      return undefined;
    };

    if (!res.ok) {
      console.error("Register failed:", res.status, data);
      const serverMsg =
        getStringProp(data, "errorMessage", "error") ||
        (typeof data === "string" ? data : JSON.stringify(data)) ||
        `HTTP ${res.status}`;
      
      // Validar mensajes específicos del backend
      let userFriendlyMessage = serverMsg;
      
      if (serverMsg.toLowerCase().includes("username") && 
          (serverMsg.toLowerCase().includes("already") || serverMsg.toLowerCase().includes("existe") || serverMsg.toLowerCase().includes("duplicado"))) {
        userFriendlyMessage = "El nombre de usuario ya está registrado. Por favor, elige otro.";
      } else if (serverMsg.toLowerCase().includes("email") && 
                 (serverMsg.toLowerCase().includes("already") || serverMsg.toLowerCase().includes("existe") || serverMsg.toLowerCase().includes("duplicado"))) {
        userFriendlyMessage = "El correo electrónico ya está registrado. ¿Ya tienes una cuenta?";
      } else if (serverMsg.toLowerCase().includes("usuario") && 
                 (serverMsg.toLowerCase().includes("existe") || serverMsg.toLowerCase().includes("duplicado"))) {
        userFriendlyMessage = "El usuario ya existe. Por favor, intenta con otro nombre de usuario o correo.";
      } else if (res.status === 400) {
        userFriendlyMessage = `❌ Error en el registro: ${serverMsg}`;
      }
      
      throw new Error(userFriendlyMessage);
    }

    console.log("Registro exitoso:", data);
    alert("✅ ¡Registro exitoso! Ahora puedes iniciar sesión.");
    navigate("/login");
  } catch (err) {
    if (err instanceof Error) setError(err.message);
    else setError("Ocurrió un error inesperado.");
  } finally {
    setLoading(false);
  }
};
  return (
    <>
      <div className="main-container">
        <header className="header-container">
          <Navbar>
            <Navbar.Brand href="#home">
              <img
                src={logo}
                className="d-inline-block align-top"
                alt="TuriHub logo"
              />
            </Navbar.Brand>
            <Nav className="">
              <Nav.Link as={Link} to="/login" className="register-link">
                Iniciar sesión
              </Nav.Link>
            </Nav>
          </Navbar>
        </header>

        <div className="body-container">
          <div className="carousel-container">
            <CircularGallery />
          </div>
          <div className="form-login-container">
            <div className="container">
              {backendStatus === 'offline' && (
                <Alert variant="warning" className="mb-3">
                  ⚠️ El servidor esta encendiendo,espera un momento por favor.
                </Alert>
              )}
              {backendStatus === 'online' && (
                <Alert variant="success" className="mb-3">
                  ✓ Servidor conectado
                </Alert>
              )}
              {error && (
                <Alert variant="danger" className="mb-3">
                  {error}
                </Alert>
              )}
              <div className="heading">Registro</div>
              <form className="form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  className="form-control"
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Nombre"
                  required
                  disabled={loading}
                />
                <input
                  type="text"
                  className="form-control"
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Apellido"
                  required
                  disabled={loading}
                />
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo Electrónico"
                  required
                  disabled={loading}
                />
                <input
                  type="text"
                  className="form-control"
                  id="userName"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nombre de Usuario"
                  required
                  disabled={loading}
                />
                <input
                  type="tel"
                  className="form-control"
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Número de Teléfono"
                  required
                  disabled={loading}
                />
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  required
                  disabled={loading}
                />
                <input
                  className="login-button"
                  type="submit"
                  value={loading ? "Registrando..." : "Registrar"}
                  disabled={loading}
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
