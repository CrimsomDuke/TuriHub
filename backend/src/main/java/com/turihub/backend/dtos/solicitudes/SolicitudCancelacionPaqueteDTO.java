package com.turihub.backend.dtos.solicitudes;

import com.turihub.backend.dtos.users.guia.GuiaDTO;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.users.Guia;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SolicitudCancelacionPaqueteDTO {
    private Long id;
    private Long paqueteId;
    private Paquete paquete;
    private Long guiaId;
    private GuiaDTO guia;
    private String motivo;
    private String estado;

    public static SolicitudCancelacionPaqueteDTO fromModel(com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete solicitud) {
        if (solicitud == null) {
            return null;
        }
        SolicitudCancelacionPaqueteDTO dto = new SolicitudCancelacionPaqueteDTO();
        dto.setId(solicitud.getId());
        dto.setPaqueteId(solicitud.getPaqueteId());
        dto.setPaquete(solicitud.getPaquete());
        dto.setGuiaId(solicitud.getGuiaId());
        dto.setGuia(GuiaDTO.fromModel(solicitud.getGuia()));
        dto.setMotivo(solicitud.getMotivo());
        dto.setEstado(solicitud.getEstado());
        return dto;
    }

    public static  com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete toModel(SolicitudCancelacionPaqueteDTO dto) {
        if (dto == null) {
            return null;
        }
        com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete solicitud = new com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete();
        solicitud.setId(dto.getId());
        solicitud.setPaqueteId(dto.getPaqueteId());
        solicitud.setGuiaId(dto.getGuiaId());
        solicitud.setMotivo(dto.getMotivo());
        solicitud.setEstado(dto.getEstado());
        return solicitud;
    }
}
