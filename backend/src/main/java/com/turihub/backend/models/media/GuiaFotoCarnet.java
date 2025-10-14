package com.turihub.backend.models.media;

import com.turihub.backend.models.users.Guia;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class GuiaFotoCarnet {

    @Getter
    @Setter
    @Id
    private Long guiaId;

    @OneToOne
    @MapsId
    @Getter
    @Setter
    @JoinColumn(name = "guia_id")
    private Guia guia;

    @Getter
    @Setter
    @Column(nullable = false)
    private String fotoAnversoPath;

    @Getter
    @Setter
    @Column(nullable = false)
    private String fotoReversoPath;

    public GuiaFotoCarnet() {
    }

}
