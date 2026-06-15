package com.turihub.backend.controllers.paquetes;

import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesCreateDTO;
import com.turihub.backend.dtos.paquetes.paquete_participantes.PaqueteParticipantesDTO;
import com.turihub.backend.dtos.paquetes.paquete_participantes.ReservaDirectaRequestDTO;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.stripe.PaymentIntentDataDTO;
import com.turihub.backend.dtos.stripe.PaymentIntentStripeDTO;
import com.turihub.backend.dtos.stripe.PaymentRegistrationRequestDTO;
import com.turihub.backend.models.paquetes.PaqueteParticipante;
import com.turihub.backend.models.payments.Payment;
import com.turihub.backend.repositories.payments.PaymentRepository;
import com.turihub.backend.services.gamificacion.GamificacionService;
import com.turihub.backend.services.paquetes.PaqueteParticipanteService;
import com.turihub.backend.services.payments.PaymentService;
import com.turihub.backend.services.stripe.StripeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@RestController
@Tag(
        name = "Paquete Participación",
        description = "Endpoints para gestionar participación en paquetes turísticos."
)
@RequestMapping("/api/paquete-participacion")
public class PaqueteParticipacionController {

    private final StripeService stripeService;
    private final PaymentService paymentService;
    private final PaqueteParticipanteService paqueteParticipanteService;
    private final GamificacionService gamificacionService;

    public PaqueteParticipacionController(StripeService stripeService, PaymentService paymentService,
                                          PaqueteParticipanteService paqueteParticipanteService,
                                          PaymentRepository paymentRepository,
                                          GamificacionService gamificacionService) {
        this.stripeService = stripeService;
        this.paymentService = paymentService;
        this.paqueteParticipanteService = paqueteParticipanteService;
        this.gamificacionService = gamificacionService;
    }

    @PostMapping("/reservar")
    @Operation(summary = "Reservar paquete sin pago",
            description = "Registra participantes directamente sin pasarela de pago (modo simplificado).")
    public StandardResult<List<PaqueteParticipantesDTO>> reservarDirecto(@RequestBody ReservaDirectaRequestDTO request) {
        StandardResult<List<PaqueteParticipantesDTO>> result = new StandardResult<>();

        if (request.getParticipantes() == null || request.getParticipantes().isEmpty()) {
            result.setSuccess(false);
            result.setErrorMessage("La lista de participantes no puede estar vacía.");
            return result;
        }

        Long encargadoId = request.getParticipantes().get(0).getEncargadoGrupoId();
        if (encargadoId == null) {
            result.setSuccess(false);
            result.setErrorMessage("El encargado del grupo es obligatorio.");
            return result;
        }

        try {
            List<PaqueteParticipante> participantes = paqueteParticipanteService.createParticipantes(
                    request.getPaqueteId(),
                    request.getParticipantes()
            );

            List<PaqueteParticipantesDTO> participantesDTOList = participantes.stream()
                    .map(PaqueteParticipantesDTO::fromModel)
                    .toList();
            result.setData(participantesDTOList);
            result.setSuccess(true);
        } catch (IllegalArgumentException e) {
            result.setSuccess(false);
            result.setErrorMessage(e.getMessage());
            return result;
        } catch (Exception e) {
            result.setSuccess(false);
            result.setErrorMessage("Error al registrar la reserva: " + e.getMessage());
            return result;
        }

        try {
            String reservaRef = "reserva:" + UUID.randomUUID();
            gamificacionService.procesarReservaConfirmada(
                    encargadoId,
                    request.getPaqueteId(),
                    reservaRef,
                    request.getParticipantes().size()
            );
        } catch (Exception ignored) {
        }

        return result;
    }

    /**
     * PASO 1: El frontend llama a esto para iniciar un pago.
     */
    @PostMapping("/create-payment-intent")
    @Operation(summary = "Crear una intención de pago (Paso 1)",
            description = "Inicia el proceso de pago. Recibe el ID del paquete y la cantidad. Devuelve un 'clientSecret' a Stripe.js.")
    public ResponseEntity<StandardResult<PaymentIntentDataDTO>> createPaymentIntent(@Valid @RequestBody PaymentIntentStripeDTO request) {
        StandardResult<PaymentIntentDataDTO> result = new StandardResult<>();
        try {
            PaymentIntent intent = stripeService.createPaymentIntent(request.getPaqueteId(), request.getQuantity());

            PaymentIntentDataDTO data = new PaymentIntentDataDTO(intent.getClientSecret(), intent.getId(), intent.getStatus(), intent.getAmount());

            result.setData(data);
            result.setSuccess(true);
            return ResponseEntity.ok(result);
        } catch (StripeException e) {
            result.setErrorMessage("Error de Stripe: " + e.getMessage());
            return ResponseEntity.status(500).body(result);
        } catch (RuntimeException e) {
            result.setErrorMessage(e.getMessage()); // Ej: "Paquete no encontrado"
            return ResponseEntity.status(404).body(result);
        }
    }

    /**
     * PASO 2: El frontend llama a esto DESPUÉS de que el pago fue exitoso en el navegador.
     */
    @PostMapping("/register-participation")
    @Operation(summary = "Registrar Participación (Paso 2)",
            description = "Confirma un pago exitoso y registra a los participantes. Debe ser llamado después de que Stripe.js confirme el pago.")
    @Transactional // Hace que todo el método sea una transacción: si falla algo, hace rollback.
    public StandardResult<List<PaqueteParticipantesDTO>> registerParticipation(@RequestBody PaymentRegistrationRequestDTO request) throws Exception {
        StandardResult<List<PaqueteParticipantesDTO>> result = new StandardResult<>();
// 1. Verificar el Pago con Stripe
        PaymentIntent intent = stripeService.retrievePaymentIntent(request.getPaymentIntentId());

        if (!intent.getStatus().equals("succeeded")) {
            result.setSuccess(false);
            result.setErrorMessage("El pago no fue exitoso. Estado actual: " + intent.getStatus());
            return result;
        }

        // 2. Verificar que no se haya usado este pago antes (Evita doble registro)
        if (paymentService.getByStripePaymentId(intent.getId()) != null) {
            result.setSuccess(false);
            result.setErrorMessage("Este pago ya ha sido registrado anteriormente.");
            return result;
        }

        Long userId = request.getParticipantes().stream()
                .findFirst()
                .map(PaqueteParticipantesCreateDTO::getEncargadoGrupoId)
                .orElse(null);

        Payment localPayment = new Payment();
        localPayment.setAmount(BigDecimal.valueOf(intent.getAmount() / 100.0)); // Convertir de centavos a unidad
        localPayment.setCurrency(intent.getCurrency());
        localPayment.setStatus(intent.getStatus());
        localPayment.setPaymentDate(LocalDateTime.now());
        localPayment.setStripePaymentId(intent.getId());
        localPayment.setUserId(userId);
        localPayment.setCreatedAt(LocalDateTime.now());
        localPayment.setDescription("Pago para paquete ID " + request.getPaqueteId() + ". Con " + request.getParticipantes().size() + " participantes.");
        localPayment.setRawResponse(intent.toJson());

        paymentService.createPayment(localPayment);

        //get the encargadoId from the any of the participantes
        if(request.getParticipantes().isEmpty()){
            result.setSuccess(false);
            result.setErrorMessage("La lista de participantes no puede estar vacía.");
            return result;
        }
        Long encargadoId = request.getParticipantes().get(0).getEncargadoGrupoId();
        localPayment.setUserId(encargadoId); // Asume que el encargado del grupo es el pagador


        // 4. Registrar a los participantes
        List<PaqueteParticipante> participantes = paqueteParticipanteService.createParticipantes(request.getPaqueteId() ,request.getParticipantes());

        gamificacionService.procesarReservaConfirmada(
                encargadoId,
                request.getPaqueteId(),
                intent.getId(),
                request.getParticipantes().size()
        );

        // 5. Devolver éxito
        List<PaqueteParticipantesDTO> participantesDTOList = participantes.stream()
                .map(PaqueteParticipantesDTO::fromModel)
                .toList();
        result.setData(participantesDTOList);
        result.setSuccess(true);
        return result;
    }

}
