package com.turihub.backend.dtos.gamificacion;

import com.turihub.backend.models.gamificacion.Temporada;

import java.time.LocalDate;

public class TemporadaDTO {

    private Long id;
    private String nombre;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
    private boolean activa;

    public TemporadaDTO() {
    }

    public static TemporadaDTO fromModel(Temporada temporada) {
        TemporadaDTO dto = new TemporadaDTO();
        dto.setId(temporada.getId());
        dto.setNombre(temporada.getNombre());
        dto.setFechaInicio(temporada.getFechaInicio());
        dto.setFechaFin(temporada.getFechaFin());
        dto.setActiva(temporada.isActiva());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public LocalDate getFechaInicio() {
        return fechaInicio;
    }

    public void setFechaInicio(LocalDate fechaInicio) {
        this.fechaInicio = fechaInicio;
    }

    public LocalDate getFechaFin() {
        return fechaFin;
    }

    public void setFechaFin(LocalDate fechaFin) {
        this.fechaFin = fechaFin;
    }

    public boolean isActiva() {
        return activa;
    }

    public void setActiva(boolean activa) {
        this.activa = activa;
    }
}
