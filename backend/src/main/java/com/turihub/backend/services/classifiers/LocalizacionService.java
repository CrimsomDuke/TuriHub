package com.turihub.backend.services.classifiers;

import com.turihub.backend.dtos.classifiers.localizacion.LocalizacionCreateUpdateDTO;
import com.turihub.backend.models.classifiers.Localizacion;
import com.turihub.backend.models.classifiers.Ciudad;
import com.turihub.backend.repositories.classifiers.LocalizacionRepository;
import com.turihub.backend.repositories.classifiers.CiudadRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LocalizacionService {
    @Autowired
    private LocalizacionRepository localizacionRepository;
    @Autowired
    private CiudadRepository ciudadRepository;
    @Autowired
    private ModelMapper modelMapper;

    public List<Localizacion> findAll() {
        return localizacionRepository.findAll();
    }

    public Optional<Localizacion> findById(Long id) {
        return localizacionRepository.findById(id);
    }

    public Localizacion createLocalizacion(LocalizacionCreateUpdateDTO dto) {
        Ciudad ciudad = ciudadRepository.findById(dto.getCiudadId()).orElse(null);
        if (ciudad == null) {
            throw new IllegalArgumentException("La ciudad no existe");
        }
        Localizacion localizacion = LocalizacionCreateUpdateDTO.map(dto);
        localizacion.setCiudad(ciudad);

        return localizacionRepository.save(localizacion);
    }

    public Localizacion updateLocalizacion(Long id, LocalizacionCreateUpdateDTO dto) {
        Localizacion existing = localizacionRepository.findById(id).orElse(null);
        if (existing == null) {
            throw new IllegalArgumentException("La localización no existe");
        }
        Ciudad ciudad = ciudadRepository.findById(dto.getCiudadId()).orElse(null);
        if (ciudad == null) {
            throw new IllegalArgumentException("La ciudad no existe");
        }
        existing.setNombre(dto.getNombre());
        existing.setLatitud(dto.getLatitud());
        existing.setLongitud(dto.getLongitud());
        existing.setCiudad(ciudad);
        existing.setCiudadId(ciudad.getId());
        return localizacionRepository.save(existing);
    }

    public void deleteById(Long id) {
        localizacionRepository.deleteById(id);
    }

    public List<Localizacion> searchLocalizaciones(String searchTerm, int page, int pageSize) {
        String search = "%" + searchTerm + "%";
        Pageable pageable = PageRequest.of(page, pageSize);
        return localizacionRepository.findByNombreLike(search, pageable);
    }

    public int countLocalizacionesBySearch(String searchTerm) {
        String search = "%" + searchTerm + "%";
        return (int) localizacionRepository.countByNombreLike(search);
    }
}

