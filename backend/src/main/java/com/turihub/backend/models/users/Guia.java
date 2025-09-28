package com.turihub.backend.models.users;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;

import java.util.Date;

@Entity
public class Guia {

    @Getter
    @Setter
    @Id
    @Column(name = "user_id")
    private Long userId;

    @Getter
    @Setter
    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Getter
    @Setter
    @Column(nullable = false)
    private String descripcion;

    @Getter
    @Setter
    @Column(nullable = false)
    private String linkContacto;

    @Getter
    @Setter
    @CreatedDate
    @Column(nullable = false)
    private Date fechaCreacion;

    public Guia(){
    }

}
