package com.turihub.backend.models.solicitudes;

import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.users.Guia;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class SolicitudCancelacionPaquete {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = true, name = "paquete_id")
    private Long paqueteId;

    @ManyToOne
    @Getter
    @JoinColumn(name = "paquete_id", insertable = false, updatable = false)
    private Paquete paquete;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = true, name = "guia_id")
    private Long guiaId;

    @Getter
    @ManyToOne
    @JoinColumn(name = "guia_id", insertable = false, updatable = false)
    private Guia guia;

    @Getter
    @Setter
    @Column(nullable = false)
    private String motivo;

    @Getter
    @Setter
    @Column(nullable = false)
    private String estado;

}
