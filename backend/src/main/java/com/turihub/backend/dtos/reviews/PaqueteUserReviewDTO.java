package com.turihub.backend.dtos.reviews;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaqueteUserReviewDTO {
    private Long id;
    private Long paqueteId;
    private Long userId;
    private String username;
    private String comentario;
    private Float rating;
    private String fechaCreacion;

    public static PaqueteUserReviewDTO fromEntity(com.turihub.backend.models.reviews.PaqueteUserReview review) {
        PaqueteUserReviewDTO dto =  new PaqueteUserReviewDTO();
        dto.setId(review.getId());
        dto.setPaqueteId(review.getPaqueteId());
        dto.setUserId(review.getUserId());
        dto.setUsername(review.getUser().getUsername());
        dto.setComentario(review.getComentario());
        dto.setRating(review.getRating());
        dto.setFechaCreacion(review.getFechaCreacion().toString());
        return dto;
    }
}
