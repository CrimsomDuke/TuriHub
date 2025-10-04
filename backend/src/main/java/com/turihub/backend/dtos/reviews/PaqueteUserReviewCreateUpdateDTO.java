package com.turihub.backend.dtos.reviews;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaqueteUserReviewCreateUpdateDTO {
    private Long paqueteId;
    private Long userId;
    private String comentario;
    private Integer rating;
}
