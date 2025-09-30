package com.turihub.backend.models.classifiers;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class Localizacion {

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
    @Column(nullable = true)
    private String latitud;

    @Getter
    @Setter
    @Column(nullable = true)
    private String longitud;

    @Getter
    @Setter
    @Column(nullable = false, name = "ciudad_id", updatable = false, insertable = false)
    private Long ciudadId;

    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name="ciudad_id")
    private Ciudad ciudad;

    public Localizacion(){
    }

}
