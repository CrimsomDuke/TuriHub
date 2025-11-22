export interface PaqueteFoto {
  id: number;
  paqueteId: number;
  imagePath: string;
}

export interface UserDTO {
  id: number;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  username: string;
  phoneNumber?: string;
}

export interface PaisDTO {
  id: number;
  nombre: string;
}

export interface CiudadDTO {
  id: number;
  nombre: string;
  paisId: number;
  pais: PaisDTO;
}

export interface GuiaDTO {
  id?: number;
  userId?: number;
  descripcion?: string;
  linkContacto?: string;
  user?: UserDTO;
  fechaCreacion?: string;
  fotosCarnet?: string | null;
}

export interface LocalizacionDTO {
  id?: number;
  nombre?: string;
  latitud?: string;
  longitud?: string;
  ciudadId?: number | null;
  ciudad?: CiudadDTO;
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