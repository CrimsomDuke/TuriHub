package com.turihub.backend.dtos.classifiers.localizacion;

import com.turihub.backend.interfaces.mapping.CustomMapping;
import com.turihub.backend.models.classifiers.Localizacion;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.cglib.core.Local;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LocalizacionCreateUpdateDTO {
    private String nombre;
    private String latitud;
    private String longitud;
    private Long ciudadId;

    public static LocalizacionCreateUpdateDTO mapFromModel(Localizacion localizacion){
        LocalizacionCreateUpdateDTO dto = new LocalizacionCreateUpdateDTO();
        dto.setNombre(localizacion.getNombre());
        dto.setLatitud(localizacion.getLatitud());
        dto.setLongitud(localizacion.getLongitud());
        dto.setCiudadId(localizacion.getCiudad().getId());
        return dto;
    }

    public static Localizacion map(LocalizacionCreateUpdateDTO dto){
        Localizacion localizacion = new Localizacion();
        localizacion.setNombre(dto.getNombre());
        localizacion.setLatitud(dto.getLatitud());
        localizacion.setLongitud(dto.getLongitud());
        return localizacion;
    }
}

