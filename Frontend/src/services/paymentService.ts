import type { 
  PaymentIntentStripeDTO, 
  PaymentIntentDataDTO, 
  PaymentRegistrationRequestDTO,
  PaqueteParticipantesDTO 
} from '../types/Payment';

const API_BASE = '/api';

export const paymentService = {
  async createPaymentIntent(data: PaymentIntentStripeDTO): Promise<PaymentIntentDataDTO> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/paquete-participacion/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: JSON.stringify(data)
    });

    const json = await response.json();
    
    if (!response.ok || !json.success) {
      throw new Error(json.errorMessage || 'Error al crear intención de pago');
    }

    return json.data;
  },

  async registerParticipation(data: PaymentRegistrationRequestDTO): Promise<PaqueteParticipantesDTO[]> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/paquete-participacion/register-participation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: JSON.stringify(data)
    });

    const json = await response.json();
    
    console.log('Respuesta del backend:', json);
    
    if (!response.ok || !json.success) {
      const errorMsg = json.errorMessage || json.message || 'Error al registrar participación';
      console.error('Error del backend:', json);
      throw new Error(errorMsg);
    }

    return json.data;
  }
};
