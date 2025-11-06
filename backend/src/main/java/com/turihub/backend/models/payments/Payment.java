package com.turihub.backend.models.payments;

import com.turihub.backend.models.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
public class Payment {

    @Getter
    @Setter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Getter
    @Setter
    @Column(name = "stripe_payment_id", nullable = false, unique = true)
    private String stripePaymentId;

    @Getter
    @Setter
    @Column(nullable = false)
    private BigDecimal amount;

    @Getter
    @Setter
    @Column(length = 10, nullable = false)
    private String currency;

    @Getter
    @Setter
    @Column(length = 50, nullable = false)
    private String status;

    @Getter
    @Setter
    @Column(name = "payment_date")
    private LocalDateTime paymentDate;

    @Getter
    @Setter
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @ManyToOne
    @Getter
    @Setter
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @Getter
    @Setter
    @Column(length = 255)
    private String description;

    @Getter
    @Setter
    @Lob
    private String rawResponse;

    @Getter
    @Setter
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Getter
    @Setter
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Payment() {
    }
}

