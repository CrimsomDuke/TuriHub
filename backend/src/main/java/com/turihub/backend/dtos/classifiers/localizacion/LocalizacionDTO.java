package com.turihub.backend.dtos.classifiers.localizacion;

import com.turihub.backend.dtos.classifiers.ciudad.CiudadDTO;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LocalizacionDTO {
    private Long id;
    private String nombre;
    private String latitud;
    private String longitud;
    private Long ciudadId;
    private CiudadDTO ciudad;
}

