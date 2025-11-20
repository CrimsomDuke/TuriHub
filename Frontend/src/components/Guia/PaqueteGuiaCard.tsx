import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Paquete } from "../../types/Paquete";
import "../../styles/PaqueteGuiaCard.css";

type Props = { 
  paquete: Paquete;
  onEdit?: (paqueteId: number) => void;
  onDelete?: (paqueteId: number) => void;
  onToggleStatus?: (paqueteId: number, currentStatus: string) => void;
};

export default function PaqueteGuiaCard({ paquete, onEdit, onDelete, onToggleStatus }: Props) {
  const [showOptions, setShowOptions] = useState(false);
  const navigate = useNavigate();
  
  const id = paquete.id;
  const title = paquete.titulo ?? "Paquete";
  const desc = paquete.descripcion ?? "";
  const price = paquete.precio ?? null;
  const imageUrl = paquete.imageUrl ?? "/placeholder.jpg";
  const currencyCode = paquete.monedaCodigo ?? paquete.moneda?.codigo ?? "USD";
  const status = paquete.estadoPaquete ?? "ACTIVO";
  const tipoTurismo = paquete.tipoTurismo ?? "";
  const localizacion = paquete.localizacion?.nombre ?? "";
  const ciudad = paquete.localizacion?.ciudad?.nombre ?? "";
  const fechaInicio = paquete.fechaInicio ? new Date(paquete.fechaInicio).toLocaleDateString() : "";
  const fechaFin = paquete.fechaFin ? new Date(paquete.fechaFin).toLocaleDateString() : "";
  const limitePersonas = paquete.limitePersonas ?? 0;

  const locale = "es-ES";
  const formattedPrice = price != null ? new Intl.NumberFormat(locale, { 
    style: "currency", 
    currency: currencyCode 
  }).format(price) : null;

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEdit) {
      onEdit(id);
    } else {
      navigate(`/paquete/${id}/edit`);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm(`¿Estás seguro de que deseas eliminar el paquete "${title}"?`)) {
      if (onDelete) {
        onDelete(id);
      }
    }
  };

  const handleToggleStatus = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleStatus) {
      onToggleStatus(id, status);
    }
  };

  const handleViewStats = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/paquete/${id}/stats`);
  };

  const getStatusBadge = () => {
    const statusClasses = {
      'ACTIVO': 'status-active',
      'INACTIVO': 'status-inactive',
      'SUSPENDIDO': 'status-suspended',
      'FINALIZADO': 'status-finished'
    };
    
    const statusLabels = {
      'ACTIVO': 'Activo',
      'INACTIVO': 'Inactivo',
      'SUSPENDIDO': 'Suspendido',
      'FINALIZADO': 'Finalizado'
    };

    return (
      <span className={`status-badge ${statusClasses[status as keyof typeof statusClasses] || 'status-default'}`}>
        {statusLabels[status as keyof typeof statusLabels] || status}
      </span>
    );
  };

  const getIncludes = () => {
    const includes: { label: string }[] = [];
    if (paquete.incluyeTransporte) includes.push({ label: "Transporte" });
    if (paquete.incluyeComida) includes.push({ label: "Comida" });
    if (paquete.incluyeHospedaje) includes.push({ label: "Hospedaje" });
    return includes;
  };

  return (
    <div className="paquete-guia-card">
      {/* Header con estado y opciones */}
      <div className="card-header">
        {getStatusBadge()}
        <div className="card-options">
          <button 
            className="options-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowOptions(!showOptions);
            }}
          >
            ⋯
          </button>
          {showOptions && (
            <div className="options-menu">
              <button onClick={handleEdit} className="option-item edit">
                Editar
              </button>
              <button onClick={handleViewStats} className="option-item stats">
                Estadísticas
              </button>
              <button onClick={handleToggleStatus} className="option-item toggle">
                {status === 'ACTIVO' ? 'Pausar' : 'Activar'}
              </button>
              <button onClick={handleDelete} className="option-item delete">
                Eliminar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Imagen */}
      <Link to={`/paquete/${id}`} className="card-link">
        <div className="image-wrapper">
          <img 
            src={imageUrl} 
            alt={title} 
            onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.jpg")} 
          />
          {tipoTurismo && (
            <div className="tourism-type">
              {tipoTurismo}
            </div>
          )}
        </div>

        {/* Contenido */}
        <div className="content">
          <h3 className="title">{title}</h3>
          
          {/* Información básica - solo lo esencial */}
          <div className="basic-info">
            <div className="location">
              {localizacion}{ciudad && `, ${ciudad}`}
            </div>
            <div className="dates-capacity">
              {fechaInicio} - {fechaFin} | {limitePersonas} pers.
            </div>
          </div>

          {/* Descripción corta */}
          <p className="description">{desc?.slice(0, 80)}{desc && desc.length > 80 ? "..." : ""}</p>

          {/* Precio y servicios en una línea */}
          <div className="footer-info">
            {formattedPrice && (
              <div className="price-compact">
                <span className="price">{formattedPrice}</span>
              </div>
            )}
            {getIncludes().length > 0 && (
              <div className="includes-compact">
                {getIncludes().slice(0, 3).map((item, index) => (
                  <span key={index} className="include-icon" title={item.label}>
                    {item.label}
                  </span>
                ))}
                {getIncludes().length > 3 && (
                  <span className="more-services">+{getIncludes().length - 3}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
