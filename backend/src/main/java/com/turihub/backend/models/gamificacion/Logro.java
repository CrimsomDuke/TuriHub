package com.turihub.backend.models.gamificacion;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;


@Entity
@Table(name = "logros")
public class Logro {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false, unique = true)
    private String codigo;

    @Getter
    @Setter
    @Column(nullable = false)
    private String nombre;

    @Getter
    @Setter
    @Column(nullable = false, length = 500)
    private String descripcion;

    @Getter
    @Setter
    @Column(nullable = false)
    private String icono;

    @Getter
    @Setter
    @Column(nullable = false, columnDefinition = "integer default 0")
    private int puntos = 0;
}
