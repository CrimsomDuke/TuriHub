import React from "react";
import { Link } from "react-router-dom";
import "../styles/package-card.css";

type Props = { paquete: any };

export default function PackageCard({ paquete }: Props) {
  const id = paquete.id ?? paquete.paqueteId;
  const title = paquete.nombre ?? paquete.titulo ?? "Paquete";
  const desc = paquete.descripcion ?? paquete.description ?? "";
  const price = paquete.precio ?? paquete.price;
  const fotos = paquete.fotos ?? paquete.photoUrls ?? [];
  const imageUrl =
    paquete.imageUrl ??
    (fotos.length ? fotos[0].imagePath ?? fotos[0].url ?? fotos[0] : null) ??
    "/placeholder.jpg";

  return (
    <div className="package-card">
      <Link to={`/paquete/${id}`}>
        <div className="image-wrapper">
          <img src={imageUrl} alt={title} onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.jpg"; }} />
        </div>
        <div className="content">
          <h3>{title}</h3>
          <p>{desc?.slice(0, 120)}</p>
          {price != null && <div className="price">COP {price}</div>}
        </div>
      </Link>
    </div>
  );
}