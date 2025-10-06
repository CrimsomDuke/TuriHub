package com.turihub.backend.dtos.solicitudes;

import com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudCancelacionPaqueteCreateDTO {
    private Long paqueteId;
    private Long guiaId;
    private String motivo;

    public static SolicitudCancelacionPaqueteCreateDTO fromModel(com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete solicitud) {
        if (solicitud == null) {
            return null;
        }
        SolicitudCancelacionPaqueteCreateDTO dto = new SolicitudCancelacionPaqueteCreateDTO();
        dto.setPaqueteId(solicitud.getPaqueteId());
        dto.setGuiaId(solicitud.getGuiaId());
        dto.setMotivo(solicitud.getMotivo());
        return dto;
    }

    public static SolicitudCancelacionPaquete toModel(SolicitudCancelacionPaqueteCreateDTO dto) {
        if (dto == null) {
            return null;
        }
        SolicitudCancelacionPaquete solicitud = new SolicitudCancelacionPaquete();
        solicitud.setPaqueteId(dto.getPaqueteId());
        solicitud.setGuiaId(dto.getGuiaId());
        solicitud.setMotivo(dto.getMotivo());
        solicitud.setEstado("PENDIENTE"); // Default state
        return solicitud;
    }
}
