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
    @Column(nullable = false, name = "user_id", insertable = false, updatable = false)
    private Long userId;

    @Getter
    @OneToOne
    @JoinColumn(name="user_id", insertable = false, updatable = false)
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
