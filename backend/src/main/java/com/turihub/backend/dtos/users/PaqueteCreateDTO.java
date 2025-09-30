package com.turihub.backend.dtos.users;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaqueteCreateDTO {
    public String titulo;
    public String descripcion;
    public String referencia;
    public String fechaInicio;
    public String fechaFin;
    public float precio;
    public int limitePersonas;
    public boolean incluyeComida;
    public boolean incluyeTransporte;
    public boolean incluyeHospedaje;
    public Long guiaId;
    public Long localizacionId;
    public String tipoTurismoNombre;
    public String monedaCodigo;
    public String estadoNombre;
}
