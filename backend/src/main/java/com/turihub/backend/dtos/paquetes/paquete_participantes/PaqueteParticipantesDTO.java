package com.turihub.backend.dtos.paquetes.paquete_participantes;

import com.turihub.backend.dtos.paquetes.PaqueteDTO;
import com.turihub.backend.models.users.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaqueteParticipantesDTO {
    public Long id;
    public String nombreParticipante;
    public String ciParticipante;
    public String fechaRegistro;
    public Long paqueteId;
    public Long encargadoGrupoId;

    public static PaqueteParticipantesDTO fromModel(com.turihub.backend.models.paquetes.PaqueteParticipante participante) {
        PaqueteParticipantesDTO dto = new PaqueteParticipantesDTO();
        dto.id = participante.getId();
        dto.nombreParticipante = participante.getNombreParticipante();
        dto.ciParticipante = participante.getCiParticipante();
        dto.fechaRegistro = participante.getFechaRegistro().toString();
        dto.paqueteId = participante.getPaqueteId();
        dto.encargadoGrupoId = participante.getEncargadoGrupoId();
        return dto;
    }

    public static com.turihub.backend.models.paquetes.PaqueteParticipante toModel(PaqueteParticipantesDTO dto) {
        com.turihub.backend.models.paquetes.PaqueteParticipante participante = new com.turihub.backend.models.paquetes.PaqueteParticipante();
        participante.setId(dto.id);
        participante.setNombreParticipante(dto.nombreParticipante);
        participante.setCiParticipante(dto.ciParticipante);
        participante.setFechaRegistro(LocalDateTime.parse(dto.fechaRegistro));
        participante.setPaqueteId(dto.paqueteId);
        participante.setEncargadoGrupoId(dto.encargadoGrupoId);
        return participante;
    }
}
