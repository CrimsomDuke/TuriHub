package com.turihub.backend.models.gamificacion;

import com.turihub.backend.models.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "eventos_puntos",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "tipo_evento", "referencia_unica"})
)
public class EventoPuntos {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false, name = "user_id", updatable = false, insertable = false)
    private Long userId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    @Getter
    @Setter
    private User user;

    @Getter
    @Setter
    @Column(nullable = false, name = "temporada_id", updatable = false, insertable = false)
    private Long temporadaId;

    @ManyToOne
    @JoinColumn(name = "temporada_id", nullable = false)
    @Getter
    @Setter
    private Temporada temporada;

    @Getter
    @Setter
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoEventoPuntos tipoEvento;

    @Getter
    @Setter
    @Column(nullable = false)
    private int puntos;

    @Getter
    @Setter
    @Column(nullable = false)
    private String referenciaUnica;

    @Getter
    @Setter
    @Column(nullable = false)
    private LocalDateTime fecha = LocalDateTime.now();
}
