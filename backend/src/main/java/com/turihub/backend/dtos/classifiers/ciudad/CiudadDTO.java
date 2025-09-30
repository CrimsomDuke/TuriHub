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
}
