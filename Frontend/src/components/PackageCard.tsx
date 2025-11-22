import React from "react";
import { Link } from "react-router-dom";
import type { Paquete } from "../types/Paquete";
import "../styles/package-card.css";

type Props = { paquete: Paquete };

export default function PackageCard({ paquete }: Props) {
  const id = paquete.id;
  const title = paquete.titulo ?? "Paquete";
  const desc = paquete.descripcion ?? "";
  const price = paquete.precio ?? null;
  const imageUrl = paquete.imageUrl ?? "/placeholder.jpg";
  // Prefer explicit monedaCodigo; fall back to nested moneda.codigo when backend returns it that way
  const currencyCode = paquete.monedaCodigo ?? paquete.moneda?.codigo ?? "USD";
  const locale = "en-US";
  const formattedPrice = price != null ? new Intl.NumberFormat(locale || undefined, { style: "currency", currency: currencyCode }).format(price) : null;

  return (
    <div className="package-card">
      <Link to={`/paquete/${id}?source=client`}>
        <div className="image-wrapper">
          <img src={imageUrl} alt={title} onError={(e)=>((e.target as HTMLImageElement).src="/placeholder.jpg")} />
        </div>
        <div className="content">
          <h3>{title}</h3>
          <p>{desc?.slice(0,120)}</p>
          {formattedPrice && <div className="price">{formattedPrice}</div>}
        </div>
      </Link>
    </div>
  );
}