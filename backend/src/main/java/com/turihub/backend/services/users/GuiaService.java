package com.turihub.backend.services.users;

import com.turihub.backend.models.users.Guia;
import com.turihub.backend.repositories.GuiaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class GuiaService {

    private final GuiaRepository guiaRepository;

    @Autowired
    public GuiaService(GuiaRepository guiaRepository) {
        this.guiaRepository = guiaRepository;
    }

    public Guia createGuia(Guia guia) {
        return guiaRepository.save(guia);
    }

    public boolean isUserGuia(Long userId) {
        return guiaRepository.findByUserId(userId) != null;
    }

    public Guia getGuiaByUserId(Long userId) {
        return guiaRepository.findByUserId(userId);
    }

}
