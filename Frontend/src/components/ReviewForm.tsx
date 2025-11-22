import React, { useState } from 'react';
import '../styles/review-form.css';
import { API_BASE_URL } from '../services/url';

interface ReviewFormProps {
  paqueteId: number;
  userId: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ReviewForm({ paqueteId, userId, onSuccess, onCancel }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comentario, setComentario] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      setError('Por favor selecciona una calificación');
      return;
    }
    
    if (!comentario.trim()) {
      setError('Por favor escribe un comentario');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(API_BASE_URL + '/api/reviews/paquete-user-reviews/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          paqueteId,
          userId,
          comentario: comentario.trim(),
          rating,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.errorMessage || 'Error al crear la reseña');
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al enviar la reseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-form-container">
      <div className="review-form-header">
        <h3>Deja tu reseña</h3>
        <button 
          className="review-form-close"
          onClick={onCancel}
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} className="review-form">
        {error && (
          <div className="review-form-error">
            {error}
          </div>
        )}

        <div className="review-form-field">
          <label>Calificación</label>
          <div className="review-form-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`review-form-star ${
                  star <= (hoveredRating || rating) ? 'active' : ''
                }`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                aria-label={`${star} estrellas`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div className="review-form-field">
          <label htmlFor="comentario">Comentario</label>
          <textarea
            id="comentario"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Comparte tu experiencia con este paquete..."
            rows={4}
            maxLength={500}
            disabled={loading}
          />
          <div className="review-form-char-count">
            {comentario.length}/500
          </div>
        </div>

        <div className="review-form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="review-form-btn review-form-btn-cancel"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="review-form-btn review-form-btn-submit"
            disabled={loading || rating === 0 || !comentario.trim()}
          >
            {loading ? 'Enviando...' : 'Publicar reseña'}
          </button>
        </div>
      </form>
    </div>
  );
}
