// Se añade la implementación completa del repositorio de pagos
package com.turihub.backend.repositories.payments;

import com.turihub.backend.models.payments.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Payment findByStripePaymentId(String stripePaymentId);
    Page<Payment> findAllByUserId(Long userId, Pageable pageable);
}

