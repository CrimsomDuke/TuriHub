package com.turihub.backend.services.classifiers;

import com.turihub.backend.dtos.classifiers.estadoPaquete.EstadoPaqueteDTO;
import com.turihub.backend.models.classifiers.EstadoPaquete;
import com.turihub.backend.repositories.classifiers.EstadoPaqueteRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EstadoPaqueteService {

    private final EstadoPaqueteRepository estadoPaqueteRepository;
    private final ModelMapper modelMapper;

    @Autowired
    public EstadoPaqueteService(EstadoPaqueteRepository estadoPaqueteRepository, ModelMapper modelMapper) {
        this.estadoPaqueteRepository = estadoPaqueteRepository;
        this.modelMapper = modelMapper;
    }

    public EstadoPaquete getEstadoPaqueteByNombre(String nombre) {
        return this.estadoPaqueteRepository.findById(nombre).orElse(null);
    }

    public List<EstadoPaquete> getAllEstadosPaquete(){
        return this.estadoPaqueteRepository.findAll();
    }

    public EstadoPaquete saveEstadoPaquete(EstadoPaqueteDTO estadoPaqueteDTO){
        EstadoPaquete estadoPaquete = this.modelMapper.map(estadoPaqueteDTO, EstadoPaquete.class);
        return this.estadoPaqueteRepository.save(estadoPaquete);
    }

    public void deleteEstadoPaquete(String nombre){
        this.estadoPaqueteRepository.deleteById(nombre);
    }
}

