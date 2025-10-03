package com.turihub.backend.services.classifiers;

import com.turihub.backend.dtos.classifiers.ciudad.CiudadCreateUpdateDTO;
import com.turihub.backend.models.classifiers.Ciudad;
import com.turihub.backend.models.classifiers.Pais;
import com.turihub.backend.repositories.classifiers.CiudadRepository;
import com.turihub.backend.repositories.classifiers.PaisRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CiudadService {
    @Autowired
    private CiudadRepository ciudadRepository;

    @Autowired
    private PaisRepository paisRepository;

    @Autowired
    private ModelMapper modelMapper;

    public List<Ciudad> findAll() {
        return ciudadRepository.findAll();
    }

    public Optional<Ciudad> findById(Long id) {
        return ciudadRepository.findById(id);
    }

    public Ciudad save(Ciudad ciudad) {
        return ciudadRepository.save(ciudad);
    }

    public void deleteById(Long id) {
        ciudadRepository.deleteById(id);
    }

    public List<Ciudad> searchCiudades(String searchTerm, int page, int pageSize) {
        String search = "%" + searchTerm + "%";
        Pageable pageable = PageRequest.of(page, pageSize);
        return ciudadRepository.findByNombreLike(search, pageable);
    }

    public int countCiudadesBySearch(String searchTerm) {
        String search = "%" + searchTerm + "%";
        return (int) ciudadRepository.countByNombreLike(search);
    }

    public Ciudad createCiudad(CiudadCreateUpdateDTO ciudadCreateDTO) {
        Pais pais = paisRepository.findById(ciudadCreateDTO.getPaisId()).orElse(null);
        if(pais == null) {
            throw new IllegalArgumentException("El país no existe");
        }

        Ciudad ciudad = new Ciudad();
        ciudad.setNombre(ciudadCreateDTO.getNombre());
        ciudad.setPaisId(ciudadCreateDTO.getPaisId());

        return ciudadRepository.save(ciudad);
    }

    public Ciudad updateCiudad(Long id, CiudadCreateUpdateDTO ciudadUpdateDTO) {
        Ciudad existingCiudad = ciudadRepository.findById(id).orElse(null);
        if (existingCiudad == null) {
            throw new IllegalArgumentException("La ciudad no existe");
        }

        Pais pais = paisRepository.findById(ciudadUpdateDTO.getPaisId()).orElse(null);
        if(pais == null) {
            throw new IllegalArgumentException("El país no existe");
        }

        //update fields
        existingCiudad.setPais(pais);
        existingCiudad.setNombre(ciudadUpdateDTO.getNombre());
        existingCiudad.setPaisId(ciudadUpdateDTO.getPaisId());

        return ciudadRepository.save(existingCiudad);
    }
}
