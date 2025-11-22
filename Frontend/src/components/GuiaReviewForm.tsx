import React, { useState } from 'react';
import type { GuiaUserReviewCreateUpdateDTO } from '../types/Review';
import { API_BASE_URL } from '../services/url';

interface GuiaReviewFormProps {
  guiaId: number;
  userId: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function GuiaReviewForm({ guiaId, userId, onSuccess, onCancel }: GuiaReviewFormProps) {
  const [comentario, setComentario] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (comentario.trim().length < 10) {
      setError('El comentario debe tener al menos 10 caracteres');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const reviewData: GuiaUserReviewCreateUpdateDTO = {
        guiaId,
        userId,
        comentario: comentario.trim()
      };

      const response = await fetch(`${API_BASE_URL}/api/reviews/guia-user-reviews/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(reviewData)
      });

      const result = await response.json();

      if (result.success) {
        onSuccess();
      } else {
        setError(result.errorMessage || 'Error al enviar el comentario');
      }
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-form">
      <h4>Escribe tu comentario sobre el guía</h4>
      {error && (
        <div style={{ 
          padding: '12px', 
          background: '#fee2e2', 
          color: '#991b1b', 
          borderRadius: 8, 
          marginBottom: 16,
          fontSize: 14
        }}>
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ 
            display: 'block', 
            marginBottom: 8, 
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            Tu comentario *
          </label>
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Comparte tu experiencia con este guía..."
            required
            minLength={10}
            rows={4}
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 8,
              border: '2px solid var(--border-color)',
              fontSize: 14,
              fontFamily: 'inherit',
              resize: 'vertical',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          />
          <div style={{ 
            fontSize: 12, 
            color: '#6b7280', 
            marginTop: 4 
          }}>
            Mínimo 10 caracteres ({comentario.length}/10)
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: 'transparent',
              color: 'var(--text-primary)',
              border: '2px solid var(--border-color)',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1
            }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || comentario.trim().length < 10}
            style={{
              padding: '10px 20px',
              background: loading || comentario.trim().length < 10 
                ? '#94a3b8' 
                : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              cursor: loading || comentario.trim().length < 10 ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Enviando...' : 'Publicar comentario'}
          </button>
        </div>
      </form>
    </div>
  );
}
