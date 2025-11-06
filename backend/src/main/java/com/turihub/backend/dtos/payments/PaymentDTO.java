package com.turihub.backend.dtos.payments;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentDTO {
    private Long id;
    private String stripePaymentId;
    private BigDecimal amount;
    private String currency;
    private String status;
    private LocalDateTime paymentDate;
    private Long userId;
    private String description;
    private String rawResponse;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

