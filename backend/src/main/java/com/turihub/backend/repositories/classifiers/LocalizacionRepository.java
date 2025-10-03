package com.turihub.backend.repositories.classifiers;

import com.turihub.backend.models.classifiers.Localizacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Pageable;
import java.util.List;

@Repository
public interface LocalizacionRepository extends JpaRepository<Localizacion, Long> {
    List<Localizacion> findByNombreLike(String nombre, Pageable pageable);
    long countByNombreLike(String nombre);
}

