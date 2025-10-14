package com.turihub.backend.dtos.paquetes.paquete_participantes;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaqueteParticipantesCreateDTO {
    @NotEmpty
    public String nombreParticipante;
    @NotEmpty
    public String ciParticipante;

    public Long paqueteId;
    public Long encargadoGrupoId;

    public static com.turihub.backend.models.paquetes.PaqueteParticipante toModel(PaqueteParticipantesCreateDTO dto) {
        com.turihub.backend.models.paquetes.PaqueteParticipante participante = new com.turihub.backend.models.paquetes.PaqueteParticipante();
        participante.setNombreParticipante(dto.nombreParticipante);
        participante.setCiParticipante(dto.ciParticipante);
        participante.setPaqueteId(dto.paqueteId);
        participante.setEncargadoGrupoId(dto.encargadoGrupoId);
        return participante;
    }


}
