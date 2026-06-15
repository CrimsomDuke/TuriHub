package com.turihub.backend.dtos.paquetes.paquete_participantes;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservaDirectaRequestDTO {

    @NotNull
    private Long paqueteId;

    @NotEmpty
    private List<PaqueteParticipantesCreateDTO> participantes;
}
