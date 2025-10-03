package com.turihub.backend.services.classifiers;

import com.turihub.backend.models.classifiers.Moneda;
import com.turihub.backend.repositories.classifiers.MonedaRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MonedaService {

    private final MonedaRepository monedaRepository;
    private final ModelMapper modelMapper;

    @Autowired
    public MonedaService(MonedaRepository monedaRepository, ModelMapper modelMapper) {
        this.monedaRepository = monedaRepository;
        this.modelMapper = modelMapper;
    }

    public Moneda getMonedaByCodigo(String codigo) {
        return this.monedaRepository.findByCodigo(codigo);
    }

    public List<Moneda> getAllMonedas(){
        return this.monedaRepository.findAll().stream().toList();
    }

}
