package com.turihub.backend.dtos.classifiers.ciudad;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonView;
import com.turihub.backend.configurations.ViewsConfiguration;
import com.turihub.backend.models.classifiers.Pais;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CiudadDTO {
    private Long id;
    private String nombre;
    private Long paisId;
    @JsonView(ViewsConfiguration.Public.class)
    private Pais pais;

    public static CiudadDTO fromModel(com.turihub.backend.models.classifiers.Ciudad ciudad) {
        CiudadDTO dto = new CiudadDTO();
        dto.id = ciudad.getId();
        dto.nombre = ciudad.getNombre();
        dto.paisId = ciudad.getPaisId();
        if (ciudad.getPais() != null) {
            dto.pais = ciudad.getPais();
        }
        return dto;
    }

    public static com.turihub.backend.models.classifiers.Ciudad toModel(CiudadDTO dto) {
        com.turihub.backend.models.classifiers.Ciudad ciudad = new com.turihub.backend.models.classifiers.Ciudad();
        ciudad.setId(dto.id);
        ciudad.setNombre(dto.nombre);
        ciudad.setPaisId(dto.paisId);
        return ciudad;
    }
}
