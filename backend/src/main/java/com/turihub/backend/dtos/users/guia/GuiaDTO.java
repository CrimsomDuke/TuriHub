package com.turihub.backend.dtos.users.guia;

import com.turihub.backend.dtos.users.UserDTO;
import com.turihub.backend.models.media.GuiaFotoCarnet;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GuiaDTO {

    public Long userId;
    public String descripcion;
    public String linkContacto;
    public UserDTO user;
    public Date fechaCreacion;

    public GuiaFotoCarnet fotosCarnet;

    //map from Model
    public static GuiaDTO fromModel(com.turihub.backend.models.users.Guia guia)
    {
        if (guia == null) {
            return null;
        }
        GuiaDTO dto = new GuiaDTO();
        dto.setUserId(guia.getUser().getId());
        dto.setDescripcion(guia.getDescripcion());
        dto.setLinkContacto(guia.getLinkContacto());
        dto.setFechaCreacion(guia.getFechaCreacion());
        dto.setUser(UserDTO.fromModel(guia.getUser()));
        return dto;
    }

}
