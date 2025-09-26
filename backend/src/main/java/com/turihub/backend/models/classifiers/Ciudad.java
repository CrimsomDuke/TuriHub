package com.turihub.backend.models.classifiers;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "Ciudades")
public class Ciudad {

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
    @Column(nullable = false, name = "pais_id", updatable = false, insertable = false)
    private Long paisId;

    @ManyToOne
    @Getter
    @JoinColumn(name="pais_id")
    private Pais pais;

    public Ciudad(){
    }

}
