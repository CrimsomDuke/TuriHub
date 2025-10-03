package com.turihub.backend.services.users;

import com.turihub.backend.dtos.users.guia.GuiaCreateDTO;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.users.GuiaRepository;
import com.turihub.backend.repositories.users.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class GuiaService {

    private final GuiaRepository guiaRepository;
    private final UserRepository userRepository;

    @Autowired
    public GuiaService(GuiaRepository guiaRepository, UserRepository userRepository) {
        this.guiaRepository = guiaRepository;
        this.userRepository = userRepository;
    }

    public Guia createGuia(GuiaCreateDTO guiaCreateDTO) {
        User user = userRepository.findById(guiaCreateDTO.getUserId()).orElse(null);
        if (user == null) {
            throw new IllegalArgumentException("El usuario no existe");
        }
        if (isUserGuia(user.getId())) {
            throw new IllegalArgumentException("El usuario ya es un guía");
        }
        Guia guia = new Guia();
        guia.setUser(user); // JPA asigna userId automáticamente por @MapsId
        guia.setDescripcion(guiaCreateDTO.getDescripcion());
        guia.setLinkContacto(guiaCreateDTO.getLinkContacto());
        guia.setFechaCreacion(guiaCreateDTO.getFechaCreacion());
        return guiaRepository.save(guia);
    }

    public boolean isUserGuia(Long userId) {
        return guiaRepository.findByUserId(userId) != null;
    }

    public Guia getGuiaByUserId(Long userId) {
        return guiaRepository.findByUserId(userId);
    }

}
