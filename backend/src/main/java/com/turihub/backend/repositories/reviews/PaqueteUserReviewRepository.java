package com.turihub.backend.repositories.reviews;

import com.turihub.backend.models.reviews.PaqueteUserReview;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaqueteUserReviewRepository extends JpaRepository<PaqueteUserReview, Long> {
    List<PaqueteUserReview> findByPaqueteId(Long paqueteId, Pageable pageable);
    long countByPaqueteId(Long paqueteId);
    List<PaqueteUserReview> findByComentarioLike(String comentario, Pageable pageable);
    long countByComentarioLike(String comentario);

    // Method to check if user already reviewed a specific package
    Optional<PaqueteUserReview> findByPaqueteIdAndUserId(Long paqueteId, Long userId);

    // Method to check if user has already reviewed a package
    boolean existsByPaqueteIdAndUserId(Long paqueteId, Long userId);

    @Query("SELECT r.paqueteId, COUNT(r), AVG(r.rating) FROM PaqueteUserReview r GROUP BY r.paqueteId")
    List<Object[]> getStatsGroupedByPaquete();
}