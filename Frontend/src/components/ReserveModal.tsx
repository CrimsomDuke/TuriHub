import React, { useState, useEffect, useRef } from 'react';
import type { PaqueteParticipantesCreateDTO } from '../types/Payment';
import type { ParticipantFormData } from '../types/Payment';
import { paymentService } from '../services/paymentService';
import { getMe } from '../services/user';
import '../styles/reserve-modal.css';

// Cargar Stripe desde el CDN (igual que el HTML)
declare const Stripe: any;

interface ReserveModalProps {
  paqueteId: number;
  paqueteTitulo: string;
  paquetePrecio: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function ReserveForm({ paqueteId, paqueteTitulo, paquetePrecio, onClose, onSuccess }: Omit<ReserveModalProps, 'isOpen'>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [step, setStep] = useState<'participants' | 'payment'>('participants');
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [participants, setParticipants] = useState<ParticipantFormData[]>([
    {
      nombre: '',
      apellido: '',
      ciParticipante: ''
    }
  ]);

  // Referencias para Stripe (igual que el HTML)
  const stripeRef = useRef<any>(null);
  const elementsRef = useRef<any>(null);
  const paymentElementRef = useRef<any>(null);
  const paymentContainerRef = useRef<HTMLFormElement>(null);

  // Cargar datos del usuario logueado como primer participante
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const userData = await getMe();
        setParticipants([{
          nombre: userData.firstName || '',
          apellido: userData.lastName || '',
          ciParticipante: userData.phoneNumber || '' // O el campo que uses para CI
        }]);
      } catch (err) {
        console.error('Error cargando datos del usuario:', err);
      }
    };
    loadUserData();
  }, []);

  const addParticipant = () => {
    setParticipants([...participants, {
      nombre: '',
      apellido: '',
      ciParticipante: ''
    }]);
  };

  const removeParticipant = (index: number) => {
    // No permitir eliminar el primer participante (encargado)
    if (index === 0) return;
    if (participants.length > 1) {
      setParticipants(participants.filter((_, i) => i !== index));
    }
  };

  const updateParticipant = (index: number, field: keyof ParticipantFormData, value: any) => {
    const updated = [...participants];
    updated[index] = { ...updated[index], [field]: value };
    setParticipants(updated);
  };

  const validateParticipants = (): boolean => {
    for (const p of participants) {
      if (!p.nombre?.trim() || !p.apellido?.trim() || !p.ciParticipante?.trim()) {
        setError('Todos los participantes deben tener nombre, apellido y documento de identidad');
        return false;
      }
    }
    return true;
  };

  // PASO 1: Cargar formulario de pago (igual que el HTML)
  const handleLoadPaymentForm = async () => {
    setError(null);
    setSuccessMessage(null);
    if (!validateParticipants()) return;
    
    setLoading(true);

    try {
      // Inicializar Stripe si aún no está inicializado
      if (!stripeRef.current) {
        const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
        if (!stripeKey) {
          throw new Error('Falta la clave pública de Stripe');
        }
        stripeRef.current = Stripe(stripeKey);
        console.log('Stripe inicializado');
      }

      // Obtener userId antes de crear el payment intent
      try {
        const userData = await getMe();
        const userId = userData.id;
        
        if (!userId || userId <= 0) {
          throw new Error('No se pudo obtener la información del usuario');
        }

        console.log('UserId obtenido:', userId);
      } catch (authError: any) {
        console.error('Error de autenticación:', authError);
        // Si el token expiró o es inválido, mostrar mensaje claro
        if (authError.message?.includes('JWT expired') || authError.message?.includes('expired')) {
          throw new Error('Tu sesión ha expirado. Por favor, cierra sesión e inicia sesión nuevamente.');
        }
        throw authError;
      }

      // Crear Payment Intent
      const paymentIntentData = await paymentService.createPaymentIntent({
        paqueteId,
        quantity: participants.length
      });

      console.log('Payment Intent creado:', paymentIntentData);

      setClientSecret(paymentIntentData.clientSecret);
      setPaymentIntentId(paymentIntentData.paymentIntentId);

      // Montar Stripe Payment Element (igual que el HTML)
      elementsRef.current = stripeRef.current.elements({ clientSecret: paymentIntentData.clientSecret });
      paymentElementRef.current = elementsRef.current.create('payment');
      
      // Pequeño delay para asegurar que el DOM esté listo
      setTimeout(() => {
        if (paymentContainerRef.current) {
          const paymentElementDiv = paymentContainerRef.current.querySelector('#payment-element');
          if (paymentElementDiv) {
            paymentElementRef.current.mount('#payment-element');
            console.log('Payment Element montado');
          }
        }
      }, 100);

      setStep('payment');
      setSuccessMessage('Por favor, ingresa los datos de tu tarjeta');
    } catch (err: any) {
      console.error('Error al cargar formulario de pago:', err);
      setError(err.message || 'Error al iniciar el pago');
    } finally {
      setLoading(false);
    }
  };

  // PASO 2: Confirmar pago y registrar (igual que el HTML)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripeRef.current || !elementsRef.current) {
      setError('Stripe no está cargado correctamente');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage('Procesando pago...');

    try {
      // 1. Confirmar pago con Stripe (igual que el HTML)
      const { error: stripeError, paymentIntent } = await stripeRef.current.confirmPayment({
        elements: elementsRef.current,
        redirect: 'if_required' // Importante: quedarse en la misma página
      });

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      if (!paymentIntent || paymentIntent.status !== 'succeeded') {
        throw new Error('El pago no fue exitoso. Estado: ' + paymentIntent?.status);
      }

      console.log('Pago exitoso! PaymentIntent:', paymentIntent);
      setSuccessMessage('¡Pago exitoso! Registrando participación...');

      // Obtener userId
      const userData = await getMe();
      const userId = userData.id;

      // 2. Transformar datos al formato del backend
      const participantesBackend: PaqueteParticipantesCreateDTO[] = participants.map(p => ({
        nombreParticipante: `${p.nombre} ${p.apellido}`.trim(),
        ciParticipante: p.ciParticipante,
        encargadoGrupoId: userId
      }));

      const registrationData = {
        paymentIntentId: paymentIntent.id,
        paqueteId,
        participantes: participantesBackend
      };

      console.log('Registrando participación:', registrationData);

      await paymentService.registerParticipation(registrationData);

      console.log('¡Reserva completada exitosamente!');
      setSuccessMessage('¡Reserva completada con éxito!');
      
      // Esperar un momento antes de cerrar para que el usuario vea el mensaje
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error en reserva:', err);
      setError(err.message || 'Error al procesar la reserva');
      setSuccessMessage(null);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = paquetePrecio * participants.length;

  return (
    <div className="reserve-modal-content">
      <div className="reserve-modal-header">
        <h2>Reservar: {paqueteTitulo}</h2>
        <button className="reserve-modal-close" onClick={onClose}>×</button>
      </div>

      {/* Mensajes de error y éxito */}
      {error && (
        <div className="reserve-error">
          {error}
        </div>
      )}
      
      {successMessage && (
        <div className="reserve-success">
          {successMessage}
        </div>
      )}

      {step === 'participants' ? (
        // PASO 1: Formulario de participantes
        <div className="reserve-participants-step">
          <h3>Participantes ({participants.length})</h3>
          <p className="reserve-price-info">
            Precio por persona: ${paquetePrecio.toFixed(2)} USD
          </p>

          {participants.map((p, index) => (
            <div key={index} className="participant-form">
              <div className="participant-header">
                <h4>Participante {index + 1} {index === 0 && '(Encargado)'}</h4>
                {index > 0 && (
                  <button 
                    type="button" 
                    onClick={() => removeParticipant(index)}
                    className="remove-participant-btn"
                  >
                    Eliminar
                  </button>
                )}
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Nombre *</label>
                  <input
                    type="text"
                    value={p.nombre}
                    onChange={(e) => updateParticipant(index, 'nombre', e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Apellido *</label>
                  <input
                    type="text"
                    value={p.apellido}
                    onChange={(e) => updateParticipant(index, 'apellido', e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Documento de Identidad (Cédula) *</label>
                  <input
                    type="text"
                    value={p.ciParticipante}
                    onChange={(e) => updateParticipant(index, 'ciParticipante', e.target.value)}
                    placeholder="Ej: 1234567 SC"
                    required
                  />
                </div>
              </div>
            </div>
          ))}

          <button type="button" onClick={addParticipant} className="add-participant-btn">
            + Agregar otro participante
          </button>

          <div className="reserve-total">
            <strong>Total a pagar:</strong> ${totalAmount.toFixed(2)} USD
          </div>

          <div className="reserve-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancelar
            </button>
            <button 
              type="button" 
              onClick={handleLoadPaymentForm} 
              className="next-btn" 
              disabled={loading}
            >
              {loading ? 'Cargando...' : '1. Cargar Formulario de Pago'}
            </button>
          </div>
        </div>
      ) : (
        // PASO 2: Formulario de pago (igual que el HTML)
        <form onSubmit={handleSubmit} className="reserve-payment-step" ref={paymentContainerRef}>
          <button 
            type="button" 
            onClick={() => setStep('participants')}
            className="back-btn"
            disabled={loading}
          >
            ← Volver a participantes
          </button>

          <h3>Información de Pago</h3>
          
          <div className="payment-summary">
            <p><strong>Participantes:</strong> {participants.length}</p>
            <p><strong>Precio por persona:</strong> ${paquetePrecio.toFixed(2)} USD</p>
            <p className="payment-total"><strong>Total:</strong> ${totalAmount.toFixed(2)} USD</p>
          </div>

          <div className="card-element-container">
            <label>Información de la Tarjeta</label>
            {/* Payment Element se montará aquí (igual que el HTML) */}
            <div id="payment-element" style={{ marginBottom: '20px' }}></div>
          </div>

          <div className="reserve-actions">
            <button type="button" onClick={onClose} className="cancel-btn" disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="pay-btn" disabled={loading}>
              {loading ? 'Procesando...' : `2. Pagar $${totalAmount.toFixed(2)} USD`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function ReserveModal(props: ReserveModalProps) {
  if (!props.isOpen) return null;

  return (
    <div className="reserve-modal-overlay" onClick={props.onClose}>
      <div className="reserve-modal" onClick={(e) => e.stopPropagation()}>
        <ReserveForm {...props} />
      </div>
    </div>
  );
}
