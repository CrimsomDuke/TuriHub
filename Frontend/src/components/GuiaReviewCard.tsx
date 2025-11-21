import React from 'react';
import type { GuiaUserReviewDTO } from '../types/Review';

interface GuiaReviewCardProps {
  review: GuiaUserReviewDTO;
}

export default function GuiaReviewCard({ review }: GuiaReviewCardProps) {
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString('es', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    } catch {
      return "—";
    }
  };

  return (
    <div className="review-card" style={{
      padding: 16,
      background: 'var(--card-bg)',
      border: '2px solid var(--border-color)',
      borderRadius: 12,
      transition: 'all 0.2s'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: 12 
      }}>
        <div>
          <div style={{ 
            fontWeight: 600, 
            color: 'var(--text-primary)',
            marginBottom: 4 
          }}>
            {review.username}
          </div>
          <div style={{ 
            fontSize: 12, 
            color: '#6b7280' 
          }}>
            {formatDate(review.fechaCreacion)}
          </div>
        </div>
      </div>
      
      <p style={{ 
        margin: 0, 
        color: 'var(--text-primary)',
        lineHeight: 1.6,
        fontSize: 14
      }}>
        {review.comentario}
      </p>
    </div>
  );
}
