export interface PaymentIntentStripeDTO {
  paqueteId: number;
  quantity: number;
}

export interface PaymentIntentDataDTO {
  clientSecret: string;
  paymentIntentId: string;
  status: string;
  amount: number;
}

// Estructura interna del formulario
export interface ParticipantFormData {
  nombre: string;
  apellido: string;
  ciParticipante: string;
}

// Estructura que espera el backend
export interface PaqueteParticipantesCreateDTO {
  nombreParticipante: string;
  ciParticipante: string;
  encargadoGrupoId: number;
}

export interface PaymentRegistrationRequestDTO {
  paymentIntentId: string;
  paqueteId: number;
  participantes: PaqueteParticipantesCreateDTO[];
}

export interface PaqueteParticipantesDTO {
  id: number;
  nombreParticipante: string;
  ciParticipante: string;
  fechaRegistro: string;
  paqueteId: number;
  encargadoGrupoId: number;
}
