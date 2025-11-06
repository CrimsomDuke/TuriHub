package com.turihub.backend.controllers.payments;

import com.turihub.backend.dtos.payments.PaymentCreateDTO;
import com.turihub.backend.dtos.payments.PaymentDTO;
import com.turihub.backend.dtos.pojos.PagedResponse;
import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.models.payments.Payment;
import com.turihub.backend.services.payments.PaymentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Payments", description = "API para pagos locales (registro de Stripe)")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private ModelMapper modelMapper;

    @PostMapping
    public StandardResult<PaymentDTO> createPayment(@RequestBody PaymentCreateDTO createDTO) {
        StandardResult<PaymentDTO> result = new StandardResult<>();
        try {
            Payment payment = modelMapper.map(createDTO, Payment.class);
            Payment saved = paymentService.createPayment(payment);
            PaymentDTO dto = modelMapper.map(saved, PaymentDTO.class);
            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/{id}")
    public StandardResult<PaymentDTO> getPaymentById(@PathVariable Long id) {
        StandardResult<PaymentDTO> result = new StandardResult<>();
        try {
            Payment payment = paymentService.getPaymentById(id);
            if (payment == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró el pago");
                return result;
            }
            PaymentDTO dto = modelMapper.map(payment, PaymentDTO.class);
            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/stripe/{stripePaymentId}")
    public StandardResult<PaymentDTO> getByStripePaymentId(@PathVariable String stripePaymentId) {
        StandardResult<PaymentDTO> result = new StandardResult<>();
        try {
            Payment payment = paymentService.getByStripePaymentId(stripePaymentId);
            if (payment == null) {
                result.setSuccess(false);
                result.setErrorMessage("No se encontró el pago");
                return result;
            }
            PaymentDTO dto = modelMapper.map(payment, PaymentDTO.class);
            result.setData(dto);
            result.setSuccess(true);
        } catch (Exception ex) {
            result.setSuccess(false);
            result.setErrorMessage(ex.getMessage());
        }
        return result;
    }

    @GetMapping("/user/{userId}")
    public PagedResponse<PaymentDTO> getPaymentsByUser(
            @PathVariable Long userId,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize) {
        PagedResponse<PaymentDTO> response = new PagedResponse<>();
        try {
            Page<Payment> pageResult = paymentService.getPaymentsByUserId(userId, page, pageSize);
            List<PaymentDTO> dtos = pageResult.getContent().stream()
                    .map(p -> modelMapper.map(p, PaymentDTO.class))
                    .collect(Collectors.toList());
            response.setContent(dtos);
            response.setPageNumber(page);
            response.setPageSize(pageSize);
            response.setTotalElements(pageResult.getTotalElements());
            response.setTotalPages(pageResult.getTotalPages());
            response.setLast(pageResult.isLast());
            response.setSuccess(true);
        } catch (Exception ex) {
            response.setSuccess(false);
            response.setErrorMessage(ex.getMessage());
        }
        return response;
    }
}

