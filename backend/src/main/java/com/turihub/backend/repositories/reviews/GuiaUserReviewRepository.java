package com.turihub.backend.repositories.reviews;

import com.turihub.backend.models.reviews.GuiaUserReview;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GuiaUserReviewRepository extends JpaRepository<GuiaUserReview, Long> {
    List<GuiaUserReview> findByGuiaId(Long guiaId, Pageable pageable);
    long countByGuiaId(Long guiaId);
    List<GuiaUserReview> findByComentarioLike(String comentario, Pageable pageable);
    long countByComentarioLike(String comentario);
}
