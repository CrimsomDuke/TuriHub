package com.turihub.backend.models.users.ciudades;

import jakarta.persistence.*;
import lombok.Generated;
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

    /*
    @Getter
    @Setter
    private Long paisId;
    */

    @Getter
    @Setter
    @Column(nullable = false)
    private String latitud;
}
