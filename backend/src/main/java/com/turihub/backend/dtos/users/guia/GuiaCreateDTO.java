package com.turihub.backend.dtos.users.guia;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GuiaCreateDTO {
    public Long userId;
    public String descripcion;
    public String linkContacto;
    public Date fechaCreacion;

}
