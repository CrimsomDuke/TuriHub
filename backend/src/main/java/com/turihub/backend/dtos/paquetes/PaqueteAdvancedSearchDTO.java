package com.turihub.backend.dtos.paquetes;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaqueteAdvancedSearchDTO {

    private String titulo;
    private String descripcion;
    private String referencia;
    private Float precioMinimo;
    private Float precioMaximo;
    private Integer limitePersonasMinimo;
    private Integer limitePersonasMaximo;
    private Long localizacionId;

    private int page;
    private int pageSize = 20;

}
