package com.turihub.backend.dtos.stripe;

import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesCreateDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentRegistrationRequestDTO {
    @NotNull @NotEmpty
    private String paymentIntentId;

    @NotNull
    private Long paqueteId;

    @NotNull
    @Valid
    private List<PaqueteParticipantesCreateDTO> participantes;
}
