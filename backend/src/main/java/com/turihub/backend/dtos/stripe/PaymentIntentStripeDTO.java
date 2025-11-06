package com.turihub.backend.dtos.stripe;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PaymentIntentStripeDTO{
    @NotNull Long paqueteId;
    @Min(1) int quantity;
}



