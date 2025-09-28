package com.turihub.backend.dtos.users.guia;

import com.turihub.backend.dtos.users.UserDTO;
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

}
