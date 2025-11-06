package com.turihub.backend.services.payments;

import com.turihub.backend.models.payments.Payment;
import com.turihub.backend.repositories.payments.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    @Autowired
    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public Payment createPayment(Payment payment) {
        // A new payment should not carry an id — if it does, Hibernate will try to merge and may throw
        // StaleObjectStateException if the row does not match. Force null id to ensure persist.
        payment.setId(null);

        if (payment.getCreatedAt() == null) {
            payment.setCreatedAt(LocalDateTime.now());
        }
        payment.setUpdatedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    @Transactional(readOnly = true)
    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id).orElse(null);
    }

    @Transactional(readOnly = true)
    public Payment getByStripePaymentId(String stripePaymentId) {
        return paymentRepository.findByStripePaymentId(stripePaymentId);
    }

    @Transactional(readOnly = true)
    public Page<Payment> getPaymentsByUserId(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return paymentRepository.findAllByUserId(userId, pageable);
    }
}
