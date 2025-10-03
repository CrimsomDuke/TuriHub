package com.turihub.backend.dtos.reviews;

import com.turihub.backend.models.reviews.GuiaUserReview;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GuiaUserReviewCreateUpdateDTO {
    private Long guiaId;
    private Long userId;
    private String comentario;
}
