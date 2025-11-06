package com.turihub.backend.services.stripe;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesDTO;
import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.repositories.paquetes.PaqueteRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StripeService {

    @Value("${stripe.api.secret-key}")
    private String stripeSecretKey;

    private PaqueteRepository paqueteRepository;

    public StripeService(PaqueteRepository paqueteRepository) {
        this.paqueteRepository = paqueteRepository;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    /**
     * Creates a PaymentIntent for a specific paquete.
     * @param paqueteId El ID del paquete a pagar.
     * @return The PaymentIntent object.
     * @throws StripeException
     */
    public PaymentIntent createPaymentIntent(Long paqueteId, int quantity) throws StripeException {

        // 1. Get the price (amount in cents) for the paquete
        long amount = getPaquetePrice(paqueteId) * quantity;

        // 2. Create the PaymentIntent parameters
        PaymentIntentCreateParams params =
                PaymentIntentCreateParams.builder()
                        .setAmount(amount)
                        .setCurrency("usd")
                        .addPaymentMethodType("card")
                        // You can add metadata to link this to your internal order
                        .putMetadata("paqueteId", paqueteId.toString())
                        .putMetadata("quantity", String.valueOf(quantity))
                        .build();

        // 3. Create and return the PaymentIntent
        return PaymentIntent.create(params);
    }

    public PaymentIntent retrievePaymentIntent(String paymentIntentId) throws StripeException {
        // Simplemente recupera el intento de Stripe.
        // La lógica de verificación estará en el controlador.
        return PaymentIntent.retrieve(paymentIntentId);
    }

    private long getPaquetePrice(Long paqueteId) {
        Paquete paquete = paqueteRepository.findById(paqueteId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid paquete ID"));

        return (long) (paquete.getPrecio() * 100); // Convert to cents
    }
}