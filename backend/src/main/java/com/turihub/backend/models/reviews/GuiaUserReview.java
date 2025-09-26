package com.turihub.backend.models.reviews;

import com.turihub.backend.models.users.Guia;
import com.turihub.backend.models.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class GuiaUserReview {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name = "guia_id")
    private Long guiaId;

    @ManyToOne
    @JoinColumn(name = "guia_id", insertable = false, updatable = false)
    @Getter
    private Guia guia;

    @Getter
    @Setter
    @Column(nullable = false, updatable = false, insertable = false, name = "user_id")
    private Long userId;

    @ManyToOne
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    @Getter
    private User user;

    @Getter
    @Setter
    @Column(nullable = false)
    private String comentario;

}
