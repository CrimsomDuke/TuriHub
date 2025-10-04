package com.turihub.backend.models.reviews;

import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.models.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
public class PaqueteUserReview {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name = "paquete_id")
    private Long paqueteId;

    @ManyToOne
    @JoinColumn(name = "paquete_id")
    @Getter
    @Setter
    private Paquete paquete;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name = "user_id")
    private Long userId;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @Getter
    @Setter
    private User user;

    @Getter
    @Setter
    @Column(nullable = false)
    private float rating;

    @Getter
    @Setter
    @Column(nullable = false)
    private String comentario;

    @Getter
    @Setter
    @Column(nullable = false)
    private LocalDate fechaCreacion;

}

