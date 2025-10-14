package com.turihub.backend.dtos.paquetes;


import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import org.springframework.format.annotation.DateTimeFormat;

@Data
public class PaqueteCreateDTO {
    @NotBlank(message = "El título no puede estar vacío")
    private String titulo;

    @NotBlank(message = "La descripción no puede estar vacía")
    private String descripcion;

    @NotBlank(message = "La referencia no puede estar vacía")
    private String referencia;

    @NotNull(message = "La fecha de inicio no puede estar vacía")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime fechaInicio;

    @NotNull(message = "La fecha de fin no puede estar vacía")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime fechaFin;

    @NotNull(message = "El precio no puede estar vacío")
    @Min(value = 0, message = "El precio debe ser un valor positivo")
    private float precio;

    @Min(value = 1, message = "El límite de personas debe ser al menos 1")
    private int limitePersonas;

    private boolean incluyeComida = false;
    private boolean incluyeHospedaje = false;
    private boolean incluyeTransporte = false;

    @NotNull(message = "La localización no puede estar vacía")
    private Long localizacionId;
    
    @NotNull(message = "El tipo de turismo no puede estar vacío")
    @NotBlank(message = "El tipo de turismo no puede estar vacío")
    private String tipoTurismoNombre;
    
    @NotNull(message = "El estado no puede estar vacío")
    private String monedaCodigo;

    @NotNull(message = "El guía no puede estar vacío")
    private Long guiaId;

    @NotNull(message = "El estado no puede estar vacío")
    private String estadoNombre;
    private MultipartFile[] imagenes;
}
