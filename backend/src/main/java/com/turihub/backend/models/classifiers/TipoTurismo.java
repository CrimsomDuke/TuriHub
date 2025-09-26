package com.turihub.backend.models.classifiers;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Entity
public class TipoTurismo {

    @Getter
    @Setter
    @Id
    private String nombre;

    public TipoTurismo(){}

}
