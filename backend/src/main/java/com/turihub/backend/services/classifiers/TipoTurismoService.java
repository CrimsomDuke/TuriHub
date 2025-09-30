package com.turihub.backend.services.classifiers;

import com.turihub.backend.models.classifiers.TipoTurismo;
import com.turihub.backend.repositories.TipoTurismoRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TipoTurismoService {

    private final TipoTurismoRepository tipoTurismoRepository;
    private final ModelMapper modelMapper;

    @Autowired
    public TipoTurismoService(TipoTurismoRepository tipoTurismoRepository, ModelMapper modelMapper) {
        this.tipoTurismoRepository = tipoTurismoRepository;
        this.modelMapper = modelMapper;
    }

    public TipoTurismo getTipoTurismoByNombre(String nombre) {
        return this.tipoTurismoRepository.findByNombre(nombre);
    }

    public List<TipoTurismo> getAllTiposTurismo(){
        return this.tipoTurismoRepository.findAll().stream().toList();
    }

}

