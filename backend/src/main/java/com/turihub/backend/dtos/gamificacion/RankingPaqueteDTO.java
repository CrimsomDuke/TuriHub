package com.turihub.backend.dtos.gamificacion;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RankingPaqueteDTO {
    private int posicion;
    private Long paqueteId;
    private String titulo;
    private String tipoTurismo;
    private long totalReservas;
    private long totalResenas;
    private double calificacionPromedio;
    private double puntuacionPopularidad;
}
