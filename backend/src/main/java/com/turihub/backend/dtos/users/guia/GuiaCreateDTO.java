package com.turihub.backend.dtos.users.guia;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GuiaCreateDTO {
    @NotNull(message = "El ID del usuario no puede estar vacío")
    public Long userId;
    @NotNull(message = "La descripción no puede estar vacía")
    public String descripcion;
    @NotNull(message = "El link de contacto no puede estar vacío")
    public String linkContacto;

    @NotNull(message = "No puede faltar las fotos de carnet")
    public MultipartFile[] fotosCarnet;

}
