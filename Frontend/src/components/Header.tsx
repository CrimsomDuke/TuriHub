import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../styles/header.css";
import { getGuiaByUserId } from "../services/guia";
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchCurrentUser, logout } from '../store/authSlice';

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
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAdmin } = useAppSelector((state) => state.auth);
  const isAuthenticated = !!localStorage.getItem("token");

  React.useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCurrentUser());
    }
  }, [isAuthenticated, dispatch]);

  function handleLogout() {
    dispatch(logout());
    setMenuOpen(false);
    navigate("/login");
  }

  function handleLogin() {
    navigate("/login");
  }

  async function checkGuia() {
    try {
      if (!user) return;
      const guiaData = await getGuiaByUserId(user.id.toString());
      if (guiaData && guiaData.success === true && !guiaData.errorMessage && guiaData.data) {
        navigate("/guia/home");
      } else {
        navigate("/guia/form");
      }
    } catch {
      navigate("/guia/form");
    }
  }

  function handleSearch() {
    if (onSearch) onSearch(searchQuery);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleSearch();
  }

  return (
    <header className="app-header">
      <div className="brand">
        <Link to="/home">TuriHub</Link>
        <Link to="/ranking" className="ranking-nav-link" style={{ marginLeft: 16, fontSize: '0.9rem' }}>
          🏆 Ranking
        </Link>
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
        <button className="search-btn" title="Buscar" onClick={handleSearch} aria-label="Buscar">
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
                    onClick={() => { onMyReservations(); setMenuOpen(false); }}
                  >
                    Mis Reservas
                  </button>
                )}
                <button
                  className="menu-item"
                  onClick={() => { setMenuOpen(false); checkGuia(); }}
                >
                  Convertirse en guía
                </button>
                {isAdmin && (
                  <button
                    className="menu-item menu-item-admin"
                    onClick={() => { setMenuOpen(false); navigate('/admin'); }}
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
          <button className="login-btn" onClick={handleLogin}>
            Iniciar Sesión
          </button>
        )}
      </div>
    </header>
  );
}
