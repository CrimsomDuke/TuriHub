package com.turihub.backend.models.gamificacion;

import com.turihub.backend.models.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
        name = "puntajes_usuario",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "temporada_id"})
)
public class PuntajeUsuario {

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
    @Column(nullable = false)
    private int puntosTotales = 0;
}
