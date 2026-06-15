package com.turihub.backend.models.gamificacion;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "temporadas")
public class Temporada {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false)
    private String nombre;

    @Getter
    @Setter
    @Column(nullable = false)
    private LocalDate fechaInicio;

    @Getter
    @Setter
    @Column(nullable = true)
    private LocalDate fechaFin;

    @Getter
    @Setter
    @Column(nullable = false)
    private boolean activa = false;
}
