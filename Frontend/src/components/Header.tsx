import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../styles/header.css";
import { getMe } from "../services/user";
import { getGuiaByUserId } from "../services/guia";

interface HeaderProps {
  onSearch?: (query: string) => void;
  onFilterToggle?: () => void;
  showFilters?: boolean;
  onMyReservations?: () => void;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
}

export default function Header({
  onSearch,
  onFilterToggle,
  showFilters = false,
  onMyReservations,
  searchQuery = "",
  onSearchQueryChange,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isAuthenticated = !!token;

  // Verificar si el usuario es administrador
  React.useEffect(() => {
    if (isAuthenticated) {
      getMe().then(user => {
        setIsAdmin(user.isAdministrator || false);
      }).catch(() => {
        setIsAdmin(false);
      });
    }
  }, [isAuthenticated]);

  function handleLogout() {
    localStorage.removeItem("token");
    setMenuOpen(false);
    navigate("/login");
  }

    function handleLogin() {
    navigate("/login");
  }

  async function checkGuia() {
    try {
      const userData = await getMe();
      const userId = userData.id.toString();
      const guiaData = await getGuiaByUserId(userId);

      if (guiaData && guiaData.success === true && !guiaData.errorMessage && guiaData.data) {
        navigate("/guia/home");
      } else {
        console.log("Usuario no registrado como guía, redirigiendo...");
        navigate("/guia/form");
      }
    } catch (error) {
      console.error("Error al verificar el estado de guía:", error);
      navigate("/guia/form");
    }
  }

  function handleSearch() {
    if (onSearch) {
      onSearch(searchQuery);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleSearch();
    }
  }

  return (
    <header className="app-header">
      <div className="brand">
        <Link to="/home">TuriHub</Link>
      </div>

      <div className="search-area">
        <input
          aria-label="Buscar paquetes"
          placeholder="Buscar destino, actividad, fecha..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          className="search-input"
        />
        <button
          className="search-btn"
          title="Buscar"
          onClick={handleSearch}
          aria-label="Buscar"
        >
          🔍
        </button>
        {onFilterToggle && (
          <button
            className="filter-btn"
            title="Filtros"
            onClick={onFilterToggle}
            aria-expanded={showFilters}
          >
            ⚙️
          </button>
        )}
      </div>

      <div className="header-actions">
        <ThemeToggle />
        
        {isAuthenticated ? (
          <div className="header-menu">
            <button
              className="menu-btn"
              aria-label="Abrir menú"
              onClick={() => setMenuOpen((s) => !s)}
            >
              <span className="hamburger" />
              <span className="hamburger" />
              <span className="hamburger" />
            </button>

            {menuOpen && (
              <div className="menu-dropdown" role="menu">
                {onMyReservations && (
                  <button
                    className="menu-item"
                    onClick={() => {
                      onMyReservations();
                      setMenuOpen(false);
                    }}
                  >
                    Mis Reservas
                  </button>
                )}
                <button
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    checkGuia();
                  }}
                >
                  Convertirse en guía
                </button>
                {isAdmin && (
                  <button
                    className="menu-item menu-item-admin"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('/admin');
                    }}
                  >
                    🛡️ Panel de Administración
                  </button>
                )}
                <button className="menu-item" onClick={handleLogout}>
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            className="login-btn"
            onClick={handleLogin}
          >
            Iniciar Sesión
          </button>
        )}
        </div>
    </header>
  );
}
