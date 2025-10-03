package com.turihub.backend.services.classifiers;

import com.turihub.backend.dtos.classifiers.tipoTurismo.TipoTurismoDTO;
import com.turihub.backend.models.classifiers.TipoTurismo;
import com.turihub.backend.repositories.classifiers.TipoTurismoRepository;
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
        return this.tipoTurismoRepository.findById(nombre).get();
    }

    public List<TipoTurismo> getAllTiposTurismo(){
        return this.tipoTurismoRepository.findAll().stream().toList();
    }

    public TipoTurismo saveTipoTurismo(TipoTurismoDTO tipoTurismoDTO){
        TipoTurismo tipoTurismo = this.modelMapper.map(tipoTurismoDTO, TipoTurismo.class);
        return this.tipoTurismoRepository.save(tipoTurismo);
    }

    public void deleteTipoTurismo(String nombre){
        this.tipoTurismoRepository.deleteById(nombre);
    }

}

