package com.turihub.backend.dtos.classifiers.moneda;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MonedaDTO {
    private String codigo;
    private boolean esCripto;
}


