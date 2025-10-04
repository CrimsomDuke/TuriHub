package com.turihub.backend.models.media;

import com.turihub.backend.models.paquetes.Paquete;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class PaqueteFoto {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Column(nullable = false, name = "paquete_id", updatable = false, insertable = false)
    private Long paqueteId;

    @ManyToOne
    @JoinColumn(name = "paquete_id", nullable = false)
    private Paquete paquete;

    public void setPaquete(Paquete paquete) {
        this.paquete = paquete;
    }

    @Getter
    @Setter
    @Column(nullable = false)
    private String imagePath;

    public PaqueteFoto() {}

}
