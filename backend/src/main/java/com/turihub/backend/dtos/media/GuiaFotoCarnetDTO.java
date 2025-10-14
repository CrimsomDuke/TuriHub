package com.turihub.backend.dtos.media;

import com.turihub.backend.dtos.users.guia.GuiaDTO;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GuiaFotoCarnetDTO {

    private Long guiaId;
    private GuiaDTO guia;
    private String fotoAnversoPath;
    private String fotoReversoPath;


    //map from Model
    public static GuiaFotoCarnetDTO fromModel(com.turihub.backend.models.media.GuiaFotoCarnet guiaFotoCarnet) {
        if (guiaFotoCarnet == null) {
            return null;
        }
        GuiaFotoCarnetDTO dto = new GuiaFotoCarnetDTO();
        dto.setGuiaId(guiaFotoCarnet.getGuia().getUserId());
        dto.setFotoAnversoPath(guiaFotoCarnet.getFotoAnversoPath());
        dto.setFotoReversoPath(guiaFotoCarnet.getFotoReversoPath());
        dto.setGuia(GuiaDTO.fromModel(guiaFotoCarnet.getGuia()));
        return dto;
    }

}
