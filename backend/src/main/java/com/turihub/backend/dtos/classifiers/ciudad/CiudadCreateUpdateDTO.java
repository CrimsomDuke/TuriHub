package com.turihub.backend.dtos.classifiers.ciudad;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CiudadCreateUpdateDTO {
    public String nombre;
    public Long paisId;
}
