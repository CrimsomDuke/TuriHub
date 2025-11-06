package com.turihub.backend.dtos.stripe;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PaymentIntentDataDTO {
    private String clientSecret;
    private String paymentIntentId;
    private String status;
    private Long amount;
}
