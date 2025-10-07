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

    public static LocalizacionDTO fromModel(com.turihub.backend.models.classifiers.Localizacion localizacion) {
        LocalizacionDTO dto = new LocalizacionDTO();
        dto.id = localizacion.getId();
        dto.nombre = localizacion.getNombre();
        dto.latitud = localizacion.getLatitud();
        dto.longitud = localizacion.getLongitud();
        dto.ciudadId = localizacion.getCiudadId();
        if (localizacion.getCiudad() != null) {
            dto.ciudad = CiudadDTO.fromModel(localizacion.getCiudad());
        }
        return dto;
    }

    public static com.turihub.backend.models.classifiers.Localizacion toModel(LocalizacionDTO dto) {
        com.turihub.backend.models.classifiers.Localizacion localizacion = new com.turihub.backend.models.classifiers.Localizacion();
        localizacion.setId(dto.id);
        localizacion.setNombre(dto.nombre);
        localizacion.setLatitud(dto.latitud);
        localizacion.setLongitud(dto.longitud);
        localizacion.setCiudadId(dto.ciudadId);
        return localizacion;
    }
}

