import React from 'react';
import type { PaqueteUserReviewDTO } from '../types/Review';
import '../styles/reviews.css';

interface ReviewCardProps {
  review: PaqueteUserReviewDTO;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      
      // Verificar que la fecha es válida
      if (isNaN(date.getTime())) {
        return dateString;
      }
      
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return 'Hoy';
      } else if (diffDays === 1) {
        return 'Ayer';
      } else if (diffDays < 7) {
        return `Hace ${diffDays} días`;
      } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `Hace ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
      } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return `Hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
      } else {
        return date.toLocaleDateString('es', { month: 'long', year: 'numeric' });
      }
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? 'star-filled' : 'star-empty'}>
            ★
          </span>
        ))}
      </div>
    );
  };

  // Backend solo envía userId, no el objeto user completo
  // Por ahora mostramos un nombre genérico
  const userName = 'Usuario';
  const userInitial = 'U';
  const profilePicture = undefined;

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="review-user-info">
          <div className="review-avatar">
            {profilePicture ? (
              <img src={profilePicture} alt={userName} />
            ) : (
              <div className="review-avatar-placeholder">
                {userInitial}
              </div>
            )}
          </div>
          <div className="review-user-details">
            <h4 className="review-user-name">{userName}</h4>
            <p className="review-date">{formatDate(review.fechaCreacion)}</p>
          </div>
        </div>
        {renderStars(review.rating)}
      </div>
      <div className="review-content">
        <p>{review.comentario}</p>
      </div>
    </div>
  );
}
