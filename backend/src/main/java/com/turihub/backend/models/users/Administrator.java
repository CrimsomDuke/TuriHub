package com.turihub.backend.models.users;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
public class Administrator {

    @Getter
    @Setter
    @Id
    @Column(nullable = false, name="user_id", insertable = false, updatable = false)
    private Long userId;

    @OneToOne
    @MapsId
    @Getter
    @Setter
    @JoinColumn(name="user_id", insertable = false, updatable = false)
    private User user;

    public Administrator(){
    }

}
