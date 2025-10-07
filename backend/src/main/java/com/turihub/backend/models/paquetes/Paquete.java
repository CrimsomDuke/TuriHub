package com.turihub.backend.models.paquetes;


import com.turihub.backend.models.classifiers.EstadoPaquete;
import com.turihub.backend.models.classifiers.Localizacion;
import com.turihub.backend.models.classifiers.Moneda;
import com.turihub.backend.models.classifiers.TipoTurismo;
import com.turihub.backend.models.users.Guia;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
public class Paquete {
    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false)
    @Size(min = 10, max = 300)
    private String titulo;

    @Getter
    @Setter
    @Column(nullable = false)
    @Size(min = 100, max = 3000)
    private String descripcion;

    @Getter
    @Setter
    @Column(nullable = true)
    @Size(min = 100, max = 1000)
    private String referencia;

    @Getter
    @Setter
    @Column(nullable = false)
    private LocalDateTime fechaInicio;

    @Getter
    @Setter
    @Column(nullable = false)
    private LocalDateTime fechaFin;

    @Getter
    @Setter
    @Column(nullable = false)
    private float precio;

    @Getter
    @Setter
    @Column(nullable = false)
    private int limitePersonas;

    @Getter
    @Setter
    @Column(nullable = false)
    private boolean incluyeComida;

    @Getter
    @Setter
    @Column(nullable = false)
    private boolean incluyeHospedaje;

    @Getter
    @Setter
    @Column(nullable = false)
    private boolean incluyeTransporte;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name = "localizacion_id")
    private Long localizacionId;


    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name = "localizacion_id", nullable = false)
    private Localizacion localizacion;

    public void setLocalizacion(Localizacion localizacion) {
        this.localizacion = localizacion;
    }

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name="tipo_turismo_nombre")
    private String tipoTurismoNombre;


    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name = "tipo_turismo_nombre", nullable = false)
    private TipoTurismo tipoTurismo;

    public void setTipoTurismo(TipoTurismo tipoTurismo) {
        this.tipoTurismo = tipoTurismo;
    }

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name="moneda_codigo")
    private String monedaCodigo;


    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name = "moneda_codigo", nullable = false)
    private Moneda moneda;

    public void setMoneda(Moneda moneda) {
        this.moneda = moneda;
    }

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name="guia_id")
    private Long guiaId;


    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name = "guia_id", nullable = false)
    private Guia guia;

    public void setGuia(Guia guia) {
        this.guia = guia;
    }


    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name="estado_nombre")
    private String estadoNombre;


    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name = "estado_nombre", nullable = false)
    private EstadoPaquete estado;

    public void setEstado(EstadoPaquete estado) {
        this.estado = estado;
    }

    public Paquete() {}

}
