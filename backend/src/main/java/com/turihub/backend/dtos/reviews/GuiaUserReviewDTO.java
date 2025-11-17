package com.turihub.backend.dtos.reviews;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GuiaUserReviewDTO {
    private Long id;
    private Long guiaId;
    private Long userId;
    private String username;
    private String guiaName;
    private String comentario;
    private String fechaCreacion;

    public static GuiaUserReviewDTO fromEntity(com.turihub.backend.models.reviews.GuiaUserReview review) {
        return new GuiaUserReviewDTO(
            review.getId(),
            review.getGuiaId(),
            review.getUserId(),
            review.getUser().getUsername(),
            (review.getGuia().getUser().getFirstName() + " " + review.getGuia().getUser().getLastName()),
            review.getComentario(),
            review.getFechaCreacion().toString()
        );
    }
}

