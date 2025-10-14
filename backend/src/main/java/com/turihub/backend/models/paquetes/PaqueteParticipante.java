package com.turihub.backend.models.paquetes;

import com.turihub.backend.models.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
public class PaqueteParticipante {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false)
    private String nombreParticipante;

    @Getter
    @Setter
    @Column(nullable = false)
    private String ciParticipante;

    @Getter
    @Setter
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime fechaRegistro = LocalDateTime.now();

    @Getter
    @Setter
    @Column(nullable = false, name = "paquete_id", updatable = false, insertable = false)
    private Long paqueteId;

    @Getter
    @Setter
    @ManyToOne
    @JoinColumn(name = "paquete_id")
    private Paquete paquete;

    @Getter
    @Setter
    @Column(nullable = false, name = "encargado_grupo_id", updatable = false, insertable = false)
    private Long encargadoGrupoId;

    @Getter
    @Setter
    @ManyToOne
    @JoinColumn(name = "encargado_grupo_id")
    private User encargadoGrupo;
}
