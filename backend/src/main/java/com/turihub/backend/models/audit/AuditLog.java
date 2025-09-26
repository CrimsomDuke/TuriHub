package com.turihub.backend.models.audit;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
public class AuditLog {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(nullable = false)
    private Long userId;

    @Getter
    @Setter
    @Column(nullable = false)
    private String action;

    @Getter
    @Setter
    @Column(nullable = false)
    private String entity;

    @Getter
    @Setter
    @Column(nullable = false)
    private Long entityId;

    @Getter
    @Setter
    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();
}
