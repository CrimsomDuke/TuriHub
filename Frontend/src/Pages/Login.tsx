import "../styles/login.css";
import logo from "../assets/logo.png";
import { Navbar, Nav, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import CircularGallery from "../components/CircularGallery";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../services/url";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
        console.info("Attempting login for user:", API_BASE_URL);
      const response = await fetch(API_BASE_URL + "/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok || data?.success === false) {
        throw new Error(
          data?.errorMessage || data?.error || "Credenciales incorrectas. Por favor, inténtalo de nuevo."
        );
      }

      const token = data?.token || data?.data?.token;
      
      if (token) {
        localStorage.setItem("token", token);
        
        // Verificar si el usuario es administrador
        try {
          const userResponse = await fetch(API_BASE_URL + "/api/auth/me", {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          
          const userData = await userResponse.json();
          
          if (userData.success && userData.data) {
            // Si es administrador, redirigir a /admin
            if (userData.data.administrator) {
              navigate("/admin");
            } else {
              // Si no es admin, redirigir a /home
              navigate("/home");
            }
          } else {
            // Si no se puede obtener info del usuario, ir a home por defecto
            navigate("/home");
          }
        } catch (err) {
          // En caso de error, ir a home por defecto
          console.error("Error fetching user info:", err);
          navigate("/home");
        }
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Ocurrió un error inesperado.");
      }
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
            <Nav.Link as={Link} to="/home" className="register-link">Inicio como Invitado</Nav.Link>
            <Nav className="">
              <Nav.Link as={Link} to="/register" className="register-link">Registrarse</Nav.Link>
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
                <Alert variant="danger" className="mb-3" role="alert">
                  {error}
                </Alert>
              )}
              <div className="heading">Log In</div>
              <form action="" className="form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Usuario"
                  required
                />
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  required
                />
                <input className="login-button" type="submit" value="Log In" disabled={loading} />
              </form>

            </div>
          </div>
        </div>
        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Loading Indicator */}
        {loading && <div className="loading-indicator">Cargando...</div>}
      </div>
    </>
  );
}