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
    @Column(nullable = false, unique = true)
    private String nombre;

    @Getter
    @Setter
    @Column(nullable = false, name = "pais_id")
    private Long paisId;

    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name="pais_id", insertable = false, updatable = false)
    private Pais pais;

    public Ciudad(){
    }

}
