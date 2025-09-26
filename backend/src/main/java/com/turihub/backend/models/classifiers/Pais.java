package com.turihub.backend.models.classifiers;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class Pais {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false, unique = true)
    private String nombre;

    public Pais(){}

}
