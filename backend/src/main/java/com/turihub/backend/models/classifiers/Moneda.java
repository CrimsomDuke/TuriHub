package com.turihub.backend.models.classifiers;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.Setter;

@Entity
public class Moneda {

    @Getter
    @Setter
    @Id
    private String codigo; // USD, EUR, etc.

    @Getter
    @Setter
    private boolean esCripto;

    public Moneda(){}

}
