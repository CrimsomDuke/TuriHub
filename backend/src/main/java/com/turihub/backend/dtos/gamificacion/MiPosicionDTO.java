package com.turihub.backend.dtos.gamificacion;

public class MiPosicionDTO {

    private int posicion;
    private int puntosTotales;
    private Long temporadaId;
    private String temporadaNombre;

    public MiPosicionDTO() {
    }

    public int getPosicion() { return posicion; }
    public void setPosicion(int posicion) { this.posicion = posicion; }

    public int getPuntosTotales() { return puntosTotales; }
    public void setPuntosTotales(int puntosTotales) { this.puntosTotales = puntosTotales; }

    public Long getTemporadaId() { return temporadaId; }
    public void setTemporadaId(Long temporadaId) { this.temporadaId = temporadaId; }

    public String getTemporadaNombre() { return temporadaNombre; }
    public void setTemporadaNombre(String temporadaNombre) { this.temporadaNombre = temporadaNombre; }
}
