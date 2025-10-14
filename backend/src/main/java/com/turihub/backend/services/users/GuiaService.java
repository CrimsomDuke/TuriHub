package com.turihub.backend.services.users;

import com.turihub.backend.dtos.users.guia.GuiaCreateDTO;
import com.turihub.backend.models.users.Guia;
import com.turihub.backend.models.users.User;
import com.turihub.backend.repositories.users.GuiaRepository;
import com.turihub.backend.repositories.users.UserRepository;
import com.turihub.backend.services.media.GuiaFotoCarnetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class GuiaService {

    private final GuiaRepository guiaRepository;
    private final UserRepository userRepository;
    private final GuiaFotoCarnetService guiaFotoCarnetService;

    @Autowired
    public GuiaService(GuiaRepository guiaRepository, UserRepository userRepository, GuiaFotoCarnetService guiaFotoCarnetService) {
        this.guiaRepository = guiaRepository;
        this.userRepository = userRepository;
        this.guiaFotoCarnetService = guiaFotoCarnetService;
    }

    public Guia createGuia(GuiaCreateDTO guiaCreateDTO) throws IOException {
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
        guia.setFechaCreacion(new java.util.Date());

        guia =  guiaRepository.save(guia);
        guiaFotoCarnetService.saveFotos(guia, guiaCreateDTO.fotosCarnet);

        return guia;
    }

    public boolean isUserGuia(Long userId) {
        return guiaRepository.findByUserId(userId) != null;
    }

    public Guia getGuiaByUserId(Long userId) {
        return guiaRepository.findByUserId(userId);
    }

}
