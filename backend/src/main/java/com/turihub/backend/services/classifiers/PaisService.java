package com.turihub.backend.services.classifiers;

import com.turihub.backend.dtos.classifiers.pais.PaisCreateDTO;
import com.turihub.backend.models.classifiers.Pais;
import com.turihub.backend.repositories.classifiers.PaisRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PaisService {
    @Autowired
    private PaisRepository paisRepository;

    @Autowired
    private ModelMapper modelMapper;

    public List<Pais> findAll() {
        return paisRepository.findAll();
    }

    public Optional<Pais> findById(Long id) {
        return paisRepository.findById(id);
    }

    public Pais save(Pais pais) {
        return paisRepository.save(pais);
    }

    public void deleteById(Long id) {
        paisRepository.deleteById(id);
    }

    public List<Pais> searchPaises(String searchTerm, int page, int pageSize) {
        String search = "%" + searchTerm + "%";
        Pageable pageable = PageRequest.of(page, pageSize);
        return paisRepository.findByNombreLike(search, pageable);
    }

    public int countPaisesBySearch(String searchTerm) {
        String search = "%" + searchTerm + "%";
        return (int) paisRepository.countByNombreLike(search);
    }

    public Pais createPais(PaisCreateDTO paisCreateDTO) {
        Pais pais = modelMapper.map(paisCreateDTO, Pais.class);
        return paisRepository.save(pais);
    }
}
