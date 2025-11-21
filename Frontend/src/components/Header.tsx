import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../styles/header.css";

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
  const token = localStorage.getItem("token");
  const isAuthenticated = !!token;

  function handleLogout() {
    localStorage.removeItem("token");
    setMenuOpen(false);
    navigate("/login");
  }

  function handleLogin() {
    navigate("/login");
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
                    navigate("/guia/form");
                    setMenuOpen(false);
                  }}
                >
                  Convertirse en guía
                </button>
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
