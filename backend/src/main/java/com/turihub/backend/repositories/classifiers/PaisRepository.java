package com.turihub.backend.repositories.classifiers;

import com.turihub.backend.models.classifiers.Pais;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaisRepository extends JpaRepository<Pais, Long> {
    List<Pais> findByNombreLike(String nombre, Pageable pageable);
    long countByNombreLike(String nombre);
}
