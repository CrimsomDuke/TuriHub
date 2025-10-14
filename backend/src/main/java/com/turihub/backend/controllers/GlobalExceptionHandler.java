package com.turihub.backend.controllers;

import com.turihub.backend.dtos.pojos.StandardResult;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import java.util.stream.Collectors;

@ControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<StandardResult<?>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        StandardResult<Object> result = new StandardResult<>();
        String errorMsg = ex.getBindingResult().getFieldErrors().stream()
                .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
                .collect(Collectors.joining("; "));
        result.setSuccess(false);
        result.setErrorMessage(errorMsg);
        return ResponseEntity.badRequest().body(result);
    }
}
