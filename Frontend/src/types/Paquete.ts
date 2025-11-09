export interface PaqueteFoto {
  id: number;
  paqueteId: number;
  imagePath: string;
}

export interface GuiaDTO {
  id?: number;
  nombre?: string;
  descripcion?: string;
}

export interface LocalizacionDTO {
  id?: number;
  nombre?: string;
  latitud?: string;
  longitud?: string;
  ciudadId?: number;
}

export interface Paquete {
  id: number;
  titulo?: string;
  descripcion?: string;
  referencia?: string;
  fechaInicio?: string;
  fechaFin?: string;
  precio?: number;
  limitePersonas?: number;
  incluyeTransporte?: boolean;
  incluyeComida?: boolean;
  incluyeHospedaje?: boolean;
  guiaId?: number;
  guia?: GuiaDTO | null;
  tipoTurismo?: string;
  localizacionId?: number;
  localizacion?: LocalizacionDTO | null;
  monedaCodigo?: string;
  // Some API responses include a nested `moneda` object instead of `monedaCodigo`.
  // Example: { moneda: { codigo: "USD", esCripto: false } }
  moneda?: {
    codigo?: string;
    esCripto?: boolean;
  } | null;
  estadoPaquete?: string;
  fotos?: PaqueteFoto[];   
  imageUrl?: string | null; 
}